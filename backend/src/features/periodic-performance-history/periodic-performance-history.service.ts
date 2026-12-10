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
import { CreatePeriodicPerformanceHistoryDto } from "./dto/create-periodic-performance-history.dto";
import { UpdatePeriodicPerformanceHistoryDto } from "./dto/update-periodic-performance-history.dto";
import { PeriodicPerformanceHistory } from "./entities/periodic-performance-history.entity";

@Injectable()
export class PeriodicPerformanceHistoryService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @InjectModel(PeriodicPerformanceHistory)
    private readonly periodicPerformanceHistoryModel: typeof PeriodicPerformanceHistory,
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
      throw new ForbiddenException("Only admins can manage performance assessments");
    }
  }

  private assertCanView(
    assessment: PeriodicPerformanceHistory,
    user: User,
  ) {
    if (
      user.role !== UserRoleEnum.ADMIN &&
      String(assessment.user_id) !== String(user.id)
    ) {
      throw new NotFoundException("Periodic performance history not found");
    }
  }

  private async safeRollback(transaction: Transaction) {
    if (!(transaction as any).finished) {
      try {
        await transaction.rollback();
      } catch (rollbackError) {
        console.error("[PeriodicPerformanceHistory.rollback]", rollbackError);
      }
    }
  }

  private isUniqueConstraintError(error: unknown) {
    return (
      typeof error === "object" &&
      error !== null &&
      "name" in error &&
      error.name === "SequelizeUniqueConstraintError"
    );
  }

  private formatDate(value: Date | string) {
    const dateOnly =
      value instanceof Date
        ? value.toISOString().slice(0, 10)
        : String(value).slice(0, 10);
    const date = new Date(`${dateOnly}T00:00:00Z`);
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  }

  private async notifyAssessedUser(assessment: PeriodicPerformanceHistory) {
    try {
      const period = String(assessment.assessment_period_type_label).toLowerCase();
      const message =
        `Hasil evaluasi kinerja ${period} periode ${this.formatDate(assessment.period_start_date)} ` +
        `sampai ${this.formatDate(assessment.period_end_date)} sudah tersedia. ` +
        `Capaian organisasi: ${assessment.organization_performance_rating}; ` +
        `rating hasil kerja: ${assessment.work_result_rating}.`;

      await this.eventEmitter.emitAsync("notification", ["system"], {
        type: "PERIODIC_PERFORMANCE_HISTORY",
        data: { id: assessment.id },
        notified_user_id: assessment.user_id,
        message,
        title: "Hasil penilaian kinerja tersedia",
      });
    } catch (error) {
      console.error(
        "[PeriodicPerformanceHistory.notifyAssessedUser]",
        error,
      );
    }
  }

  async create(
    createPeriodicPerformanceHistoryDto: CreatePeriodicPerformanceHistoryDto,
    user: User,
  ) {
    this.assertAdmin(user);

    const assessedUser = await this.userModel.findByPk(
      createPeriodicPerformanceHistoryDto.user_id,
    );
    if (!assessedUser || assessedUser.role !== UserRoleEnum.USER) {
      throw new NotFoundException("User not found");
    }

    const employeeHistory = await this.employeeHistoryModel.findOne({
      where: { user_id: createPeriodicPerformanceHistoryDto.user_id },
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
      where: { user_id: createPeriodicPerformanceHistoryDto.user_id },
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
      : positionAssignments[0]?.position_name;

    const transaction = await this.sequelize.transaction();
    try {
      const assessment = await this.periodicPerformanceHistoryModel.create(
        {
          ...createPeriodicPerformanceHistoryDto,
          work_unit_id: employeeHistory.work_unit_id,
          agency_name: workUnit.unit_name,
          employee_name: employeeHistory.name,
          employee_nip: employeeHistory.nip,
          rank_type: employeeHistory.rank_type,
          employee_position: employeePosition || "Belum ditetapkan",
        },
        { transaction },
      );

      await transaction.commit();
      await this.notifyAssessedUser(assessment);

      return this.response.success(
        assessment,
        201,
        "Successfully create periodic performance history",
      );
    } catch (error) {
      console.error("[PeriodicPerformanceHistory.create]", error);
      await this.safeRollback(transaction);
      if (this.isUniqueConstraintError(error)) {
        return this.response.fail(
          "An assessment already exists for this employee, year, and period",
          409,
        );
      }
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const queryBuilder = new QueryBuilderHelper(
        this.periodicPerformanceHistoryModel,
        query,
      );

      if (user.role !== UserRoleEnum.ADMIN) {
        queryBuilder.where({ user_id: user.id });
      }

      const { count, data } = await queryBuilder.getResult();
      return this.response.success(
        { count, periodic_performance_histories: data },
        200,
        "Successfully get periodic performance histories",
      );
    } catch (error) {
      console.error("[PeriodicPerformanceHistory.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findOne(
    assessment: PeriodicPerformanceHistory,
    user: User,
  ) {
    this.assertCanView(assessment, user);
    return this.response.success(
      assessment,
      200,
      "Successfully get periodic performance history",
    );
  }

  async update(
    assessment: PeriodicPerformanceHistory,
    updateDto: UpdatePeriodicPerformanceHistoryDto,
    user: User,
  ) {
    this.assertAdmin(user);

    const start = new Date(
      updateDto.period_start_date ?? assessment.period_start_date,
    );
    const end = new Date(
      updateDto.period_end_date ?? assessment.period_end_date,
    );
    const year = updateDto.assessment_year ?? assessment.assessment_year;
    if (
      end < start ||
      start.getUTCFullYear() !== year ||
      end.getUTCFullYear() !== year
    ) {
      throw new BadRequestException(
        "Assessment dates must be ordered and within assessment_year",
      );
    }

    const transaction = await this.sequelize.transaction();
    try {
      await assessment.update(updateDto, { transaction });
      await transaction.commit();
      await this.notifyAssessedUser(assessment);

      return this.response.success(
        assessment,
        200,
        "Successfully update periodic performance history",
      );
    } catch (error) {
      console.error("[PeriodicPerformanceHistory.update]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async remove(assessment: PeriodicPerformanceHistory, user: User) {
    this.assertAdmin(user);

    const transaction = await this.sequelize.transaction();
    try {
      await assessment.destroy({ transaction });
      await transaction.commit();

      return this.response.success(
        {},
        200,
        "Successfully delete periodic performance history",
      );
    } catch (error) {
      console.error("[PeriodicPerformanceHistory.remove]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }
}
