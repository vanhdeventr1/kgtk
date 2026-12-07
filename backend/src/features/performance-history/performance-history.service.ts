import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Inject,
  NotFoundException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/sequelize";
import { Op, Transaction } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { QueryBuilderHelper } from "src/cores/helpers/query-builder.helper";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { User } from "../user/entities/user.entity";
import UserRoleEnum from "../user/enums/user-role.enum";
import { EmployeeHistory } from "../employee-history/entities/employee-history.entity";
import { PositionAssignment } from "../position-assignment/entities/position-assignment.entity";
import { ApprovalRequest } from "../approval/entities/approval-request.entity";
import { ApprovalStatus } from "../approval/enums/approval-status.enum";
import { WorkUnit } from "../work-unit/entities/work-unit.entity";
import { CreatePerformanceHistoryDto } from "./dto/create-performance-history.dto";
import { UpdatePerformanceHistoryDto } from "./dto/update-performance-history.dto";
import { PerformanceHistory } from "./entities/performance-history.entity";

@Injectable()
export class PerformanceHistoryService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @InjectModel(PerformanceHistory)
    private readonly performanceHistoryModel: typeof PerformanceHistory,
    @InjectModel(User)
    private readonly userModel: typeof User,
    @InjectModel(EmployeeHistory)
    private readonly employeeHistoryModel: typeof EmployeeHistory,
    @InjectModel(PositionAssignment)
    private readonly positionAssignmentModel: typeof PositionAssignment,
    @InjectModel(ApprovalRequest)
    private readonly approvalModel: typeof ApprovalRequest,
    @InjectModel(WorkUnit)
    private readonly workUnitModel: typeof WorkUnit,
  ) {}

  private assertAdmin(user: User) {
    if (user?.role !== UserRoleEnum.ADMIN) {
      throw new ForbiddenException(
        "Only admins can manage annual performance assessments",
      );
    }
  }

  private assertCanView(assessment: PerformanceHistory, user: User) {
    if (
      user.role !== UserRoleEnum.ADMIN &&
      String(assessment.user_id) !== String(user.id)
    ) {
      throw new NotFoundException("Performance history not found");
    }
  }

  private async safeRollback(transaction: Transaction) {
    if (!(transaction as any).finished) {
      try {
        await transaction.rollback();
      } catch (rollbackError) {
        console.error("[PerformanceHistory.rollback]", rollbackError);
      }
    }
  }

  private async notifyAssessedUser(
    assessment: PerformanceHistory,
    updated = false,
  ) {
    try {
      const message =
        `Hasil penilaian tahunan tahun ${assessment.evaluation_year} ` +
        `${updated ? "sudah diperbarui" : "sudah tersedia"}. ` +
        `Capaian kinerja organisasi: ${assessment.organization_performance_rating}. ` +
        `Rating hasil kerja: ${assessment.work_result_rating}.`;

      await this.eventEmitter.emitAsync("notification", ["system"], {
        type: "PERFORMANCE_HISTORY",
        data: { id: assessment.id },
        notified_user_id: assessment.user_id,
        message,
        title: updated
          ? "Hasil penilaian kinerja tahunan diperbarui"
          : "Hasil penilaian kinerja tahunan tersedia",
      });
    } catch (error) {
      console.error("[PerformanceHistory.notifyAssessedUser]", error);
    }
  }

  async create(dto: CreatePerformanceHistoryDto, user: User) {
    this.assertAdmin(user);

    const targetUser = await this.userModel.findByPk(dto.user_id);
    if (!targetUser || targetUser.role !== UserRoleEnum.USER) {
      throw new NotFoundException("User not found");
    }
    const employeeHistory = await this.employeeHistoryModel.findOne({
      where: { user_id: dto.user_id },
      order: [["updated_at", "DESC"], ["id", "DESC"]],
    });
    if (!employeeHistory) {
      throw new NotFoundException("Employee history not found for user");
    }
    if (!employeeHistory.work_unit_id) {
      throw new NotFoundException("Employee does not have a work unit assigned");
    }

    const workUnit = await this.workUnitModel.findByPk(employeeHistory.work_unit_id);
    if (!workUnit) {
      throw new NotFoundException("Employee work unit was not found");
    }

    const positionAssignments = await this.positionAssignmentModel.findAll({
        where: { user_id: dto.user_id },
        order: [["updated_at", "DESC"], ["id", "DESC"]],
      });
    const positionIds = positionAssignments.map((assignment) => assignment.id);
    const positionApprovals = positionIds.length
      ? await this.approvalModel.findAll({
        where: {
          entity_type: "POSITION_ASSIGNMENT",
          entity_id: { [Op.in]: positionIds },
        },
        order: [["created_at", "DESC"]],
      })
      : [];
    const approvedPosition = positionApprovals.find(
      (approval) => approval.status === ApprovalStatus.APPROVED,
    );
    let approvedPositionData: any = approvedPosition?.record_snapshot;
    while (typeof approvedPositionData === "string") {
      try {
        approvedPositionData = JSON.parse(approvedPositionData);
      } catch {
        break;
      }
    }
    const employeePosition = approvedPosition
      ? approvedPositionData?.position_name
      : positionApprovals.length === 0
        ? positionAssignments[0]?.position_name
        : undefined;
    if (!employeePosition) {
      throw new NotFoundException(
        "Employee does not have an approved position assignment",
      );
    }

    const transaction = await this.sequelize.transaction();
    try {
      const assessment = await this.performanceHistoryModel.create(
        {
          ...dto,
          work_unit_id: employeeHistory.work_unit_id,
          agency_name: workUnit.unit_name,
          employee_name: employeeHistory.name,
          employee_nip: employeeHistory.nip,
          rank_type: employeeHistory.rank_type,
          employee_position: employeePosition,
        },
        { transaction },
      );

      await transaction.commit();
      await this.notifyAssessedUser(assessment);

      return this.response.success(
        assessment,
        201,
        "Successfully create performance history",
      );
    } catch (error) {
      console.error("[PerformanceHistory.create]", error);
      await this.safeRollback(transaction);
      const isUniqueConstraintError =
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        error.name === "SequelizeUniqueConstraintError";
      if (isUniqueConstraintError) {
        return this.response.fail(
          "An annual assessment already exists for this user, work unit, and year",
          400,
        );
      }
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const queryBuilder = new QueryBuilderHelper(
        this.performanceHistoryModel,
        query,
      );
      if (user.role !== UserRoleEnum.ADMIN) {
        queryBuilder.where({ user_id: user.id });
      }

      const { count, data } = await queryBuilder.getResult();
      return this.response.success(
        { count, performance_histories: data },
        200,
        "Successfully get performance histories",
      );
    } catch (error) {
      console.error("[PerformanceHistory.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findOne(assessment: PerformanceHistory, user: User) {
    this.assertCanView(assessment, user);
    return this.response.success(
      assessment,
      200,
      "Successfully get performance history",
    );
  }

  async update(
    assessment: PerformanceHistory,
    dto: UpdatePerformanceHistoryDto,
    user: User,
  ) {
    this.assertAdmin(user);

    const year = dto.evaluation_year ?? assessment.evaluation_year;
    const start = new Date(
      dto.period_start_date ?? assessment.period_start_date,
    );
    const end = new Date(dto.period_end_date ?? assessment.period_end_date);
    if (
      end < start ||
      start.getUTCFullYear() !== year ||
      end.getUTCFullYear() !== year
    ) {
      throw new BadRequestException(
        "Assessment dates must be ordered and within evaluation_year",
      );
    }

    const transaction = await this.sequelize.transaction();
    try {
      await assessment.update(dto, { transaction });
      await transaction.commit();
      await this.notifyAssessedUser(assessment, true);

      return this.response.success(
        assessment,
        200,
        "Successfully update performance history",
      );
    } catch (error) {
      console.error("[PerformanceHistory.update]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async remove(assessment: PerformanceHistory, user: User) {
    this.assertAdmin(user);

    const transaction = await this.sequelize.transaction();
    try {
      await assessment.destroy({ transaction });
      await transaction.commit();

      return this.response.success(
        {},
        200,
        "Successfully delete performance history",
      );
    } catch (error) {
      console.error("[PerformanceHistory.remove]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }
}
