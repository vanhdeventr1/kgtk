import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { Op } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { AchievementHistory } from "../achievement-history/entities/achievement-history.entity";
import { ApprovalRequest } from "../approval/entities/approval-request.entity";
import { ApprovalStatus } from "../approval/enums/approval-status.enum";
import { CertificateHistory } from "../certificate-history/entities/certificate-history.entity";
import { EducationHistory } from "../education-history/entities/education-history.entity";
import { EmployeeHistory } from "../employee-history/entities/employee-history.entity";
import { FamilyHistory } from "../family-history/entities/family-history.entity";
import { OrganizationHistory } from "../organization-history/entities/organization-history.entity";
import { PerformanceHistory } from "../performance-history/entities/performance-history.entity";
import { PeriodicPerformanceHistory } from "../periodic-performance-history/entities/periodic-performance-history.entity";
import { PositionAssignment } from "../position-assignment/entities/position-assignment.entity";
import { PppkDocument } from "../pppk-document/entities/pppk-document.entity";
import { ProfessionHistory } from "../profession-history/entities/profession-history.entity";
import { WorkAssignment } from "../work-assignment/entities/work-assignment.entity";
import { WorkUnit } from "../work-unit/entities/work-unit.entity";
import UserRoleEnum from "./enums/user-role.enum";
import { CreateAdminUserDto } from "./dto/create-admin-user.dto";
import { UpdateAdminUserDto } from "./dto/update-admin-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { User } from "./entities/user.entity";
import { S3Helper } from "src/cores/helpers/s3.helper";
import { ChangePasswordDto } from "./dto/change-password.dto";

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @InjectModel(EmployeeHistory) private readonly employeeHistoryModel: typeof EmployeeHistory,
    @InjectModel(FamilyHistory) private readonly familyHistoryModel: typeof FamilyHistory,
    @InjectModel(EducationHistory) private readonly educationHistoryModel: typeof EducationHistory,
    @InjectModel(CertificateHistory) private readonly certificateHistoryModel: typeof CertificateHistory,
    @InjectModel(ProfessionHistory) private readonly professionHistoryModel: typeof ProfessionHistory,
    @InjectModel(AchievementHistory) private readonly achievementHistoryModel: typeof AchievementHistory,
    @InjectModel(OrganizationHistory) private readonly organizationHistoryModel: typeof OrganizationHistory,
    @InjectModel(PositionAssignment) private readonly positionAssignmentModel: typeof PositionAssignment,
    @InjectModel(WorkAssignment) private readonly workAssignmentModel: typeof WorkAssignment,
    @InjectModel(PerformanceHistory) private readonly performanceHistoryModel: typeof PerformanceHistory,
    @InjectModel(PeriodicPerformanceHistory) private readonly periodicPerformanceHistoryModel: typeof PeriodicPerformanceHistory,
    @InjectModel(PppkDocument) private readonly pppkDocumentModel: typeof PppkDocument,
    @InjectModel(ApprovalRequest) private readonly approvalModel: typeof ApprovalRequest,
    @InjectModel(WorkUnit) private readonly workUnitModel: typeof WorkUnit,
  ) {}

  private assertAdmin(user: User) {
    if (!user || user.role !== UserRoleEnum.ADMIN) {
      throw new ForbiddenException("Only admins can manage employee accounts");
    }
  }

  async findAll(query: any, currentUser: User) {
    this.assertAdmin(currentUser);
    const where: any = { role: UserRoleEnum.USER };
    const search = String(query.q || "").trim();
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { username: { [Op.like]: `%${search}%` } },
      ];
    }
    if (query.is_active === "true" || query.is_active === "false") {
      where.is_active = query.is_active === "true";
    }

    const limit = Math.min(Math.max(Number(query.limit) || 50, 1), 100);
    const page = Math.max(Number(query.page) || 1, 1);
    const { count, rows } = await this.userModel.findAndCountAll({
      where,
      limit,
      offset: (page - 1) * limit,
      order: [["created_at", "DESC"]],
    });

    const ids = rows.map((user) => user.id);
    const employeeRecords = ids.length
      ? await this.employeeHistoryModel.findAll({
          where: { user_id: { [Op.in]: ids } },
          order: [["updated_at", "DESC"]],
        })
      : [];
    const assignments = ids.length
      ? await this.positionAssignmentModel.findAll({
          where: { user_id: { [Op.in]: ids } },
          order: [["updated_at", "DESC"]],
        })
      : [];
    const approvalRows = ids.length
      ? await this.approvalModel.findAll({
          where: { submitted_by: { [Op.in]: ids } },
          order: [["created_at", "DESC"]],
        })
      : [];
    const workUnitIds = [...new Set(employeeRecords.map((record) => record.work_unit_id).filter(Boolean))];
    const workUnits = workUnitIds.length
      ? await this.workUnitModel.findAll({ where: { id: { [Op.in]: workUnitIds } } })
      : [];
    const employeeByUser = new Map<number, any>();
    for (const record of employeeRecords) {
      if (!employeeByUser.has(Number(record.user_id))) {
        employeeByUser.set(Number(record.user_id), record.get({ plain: true }));
      }
    }
    const assignmentByUser = new Map<number, any>();
    for (const userId of ids) {
      const userAssignments = assignments.filter(
        (assignment) => Number(assignment.user_id) === Number(userId),
      );
      const approvedAssignment = userAssignments.find((assignment) =>
        approvalRows.some(
          (approval) => approval.entity_type === "POSITION_ASSIGNMENT" &&
            Number(approval.entity_id) === Number(assignment.id) &&
            approval.status === ApprovalStatus.APPROVED,
        ),
      );
      if (approvedAssignment) {
        const approvedSnapshot = approvalRows.find(
          (approval) => approval.entity_type === "POSITION_ASSIGNMENT" &&
            Number(approval.entity_id) === Number(approvedAssignment.id) &&
            approval.status === ApprovalStatus.APPROVED,
        );
        assignmentByUser.set(userId, this.parseSnapshot(approvedSnapshot?.record_snapshot));
      } else if (userAssignments.length && userAssignments.every((assignment) =>
        !approvalRows.some((approval) =>
          approval.entity_type === "POSITION_ASSIGNMENT" &&
          Number(approval.entity_id) === Number(assignment.id),
        ),
      )) {
        assignmentByUser.set(userId, userAssignments[0].get({ plain: true }));
      }
    }
    const workUnitById = new Map(workUnits.map((unit) => [Number(unit.id), unit.get({ plain: true })]));

    return this.response.success(
      {
        count,
        users: rows.map((user) => {
          const employeeHistory = employeeByUser.get(Number(user.id)) ?? null;
          return {
            ...user.get({ plain: true }),
            employee_history: employeeHistory,
            position_assignment: assignmentByUser.get(Number(user.id)) ?? null,
            work_unit: employeeHistory
              ? workUnitById.get(Number(employeeHistory.work_unit_id)) ?? null
              : null,
          };
        }),
      },
      200,
      "Successfully get users",
    );
  }

  async createAdminUser(dto: CreateAdminUserDto, currentUser: User) {
    this.assertAdmin(currentUser);
    const existing = await this.userModel.findOne({
      where: { [Op.or]: [{ email: dto.email }, { username: dto.username }] },
    });
    if (existing) {
      throw new ConflictException("Email or username is already in use");
    }

    const hashedPassword = await Bun.password.hash(dto.password, {
      algorithm: "bcrypt",
      cost: 10,
    });
    const created = await this.userModel.create({
      name: dto.name.trim(),
      email: dto.email.trim(),
      username: dto.username.trim(),
      password: hashedPassword,
      role: UserRoleEnum.USER,
      is_active: dto.is_active ?? true,
    });
    return this.response.success(created, 201, "Employee account created");
  }

  async setActive(id: number, isActive: boolean, currentUser: User) {
    this.assertAdmin(currentUser);
    const target = await this.userModel.findByPk(id);
    if (!target || target.role !== UserRoleEnum.USER) {
      throw new NotFoundException("Employee account not found");
    }
    await target.update({ is_active: isActive });
    return this.response.success(target, 200, "Employee account status updated");
  }

  async updateAdminUser(id: number, dto: UpdateAdminUserDto, currentUser: User) {
    this.assertAdmin(currentUser);
    const target = await this.userModel.findByPk(id);
    if (!target || target.role !== UserRoleEnum.USER) {
      throw new NotFoundException("Employee account not found");
    }

    const name = dto.name.trim();
    const username = dto.username.trim();
    const email = dto.email.trim();
    const duplicate = await this.userModel.findOne({
      where: {
        id: { [Op.ne]: id },
        [Op.or]: [{ username }, { email }],
      },
    });
    if (duplicate) {
      throw new ConflictException("Email or username is already in use");
    }

    await target.update({ name, username, email });
    return this.response.success(target, 200, "Employee account updated");
  }

  private async visibleApprovedHistory(
    model: any,
    entityType: string | null,
    userId: number,
    approvals: ApprovalRequest[],
  ) {
    const records = await model.findAll({ where: { user_id: userId }, order: [["created_at", "DESC"]] });
    return records.flatMap((record: any) => {
      const plain = record.get({ plain: true });
      if (!entityType) return [plain];

      const related = approvals.filter(
        (request) => request.entity_type === entityType && Number(request.entity_id) === Number(record.id),
      );
      if (!related.length) return [plain]; // Existing records created before approval tracking.
      const approved = related.find((request) => request.status === ApprovalStatus.APPROVED);
      const snapshot = this.parseSnapshot(approved?.record_snapshot);
      return snapshot ? [snapshot] : [];
    });
  }

  private parseSnapshot(snapshot: unknown): any {
    let value = snapshot;
    while (typeof value === "string") {
      try {
        value = JSON.parse(value);
      } catch {
        return { data: value };
      }
    }
    if (value && typeof value === "object" && !Array.isArray(value)) return value;
    return value === null || value === undefined ? null : { data: value };
  }

  async getAdminProfile(id: number, currentUser: User) {
    this.assertAdmin(currentUser);
    const target = await this.userModel.findByPk(id);
    if (!target || target.role !== UserRoleEnum.USER) {
      throw new NotFoundException("Employee account not found");
    }

    const [employeeHistory, approvals] = await Promise.all([
      this.employeeHistoryModel.findOne({ where: { user_id: id }, order: [["updated_at", "DESC"]] }),
      this.approvalModel.findAll({ where: { submitted_by: id }, order: [["created_at", "DESC"]] }),
    ]);
    const employee = employeeHistory?.get({ plain: true }) ?? null;
    const workUnit = employee?.work_unit_id
      ? await this.workUnitModel.findByPk(employee.work_unit_id)
      : null;

    const historyModels = {
      family_histories: [this.familyHistoryModel, "FAMILY_HISTORY"],
      education_histories: [this.educationHistoryModel, "EDUCATION_HISTORY"],
      certificate_histories: [this.certificateHistoryModel, "CERTIFICATE_HISTORY"],
      profession_histories: [this.professionHistoryModel, "PROFESSION_HISTORY"],
      achievement_histories: [this.achievementHistoryModel, "ACHIEVEMENT_HISTORY"],
      organization_histories: [this.organizationHistoryModel, "ORGANIZATION_HISTORY"],
      position_assignments: [this.positionAssignmentModel, "POSITION_ASSIGNMENT"],
      work_assignments: [this.workAssignmentModel, "WORK_ASSIGNMENT"],
      performance_histories: [this.performanceHistoryModel, null],
      periodic_performance_histories: [this.periodicPerformanceHistoryModel, null],
      pppk_documents: [this.pppkDocumentModel, null],
    } as const;

    const histories: Record<string, any[]> = {};
    await Promise.all(Object.entries(historyModels).map(async ([key, [model, entityType]]) => {
      histories[key] = await this.visibleApprovedHistory(model, entityType, id, approvals);
    }));

    return this.response.success(
      {
        user: target.get({ plain: true }),
        employee_history: employee,
        work_unit: workUnit?.get({ plain: true }) ?? null,
        histories,
      },
      200,
      "Successfully get employee profile",
    );
  }

  async findOne(user: User) {
    return this.response.success(user, 200, "Successfully get user");
  }

  async update(user: User, updateUserDto: UpdateUserDto) {
    const name = updateUserDto.name.trim();
    const username = updateUserDto.username.trim();
    const email = updateUserDto.email.trim();
    const duplicate = await this.userModel.findOne({
      where: {
        id: { [Op.ne]: user.id },
        [Op.or]: [{ username }, { email }],
      },
    });
    if (duplicate) {
      throw new ConflictException("Email or username is already in use");
    }

    await user.update({ name, username, email });
    return this.response.success({ user }, 200, "Successfully updated user");
  }

  async updatePhotoProfile(user: User, file: Express.Multer.File) {
    const transaction = await this.sequelize.transaction();
    try {
      const s3Helper = new S3Helper();
      if (user.file_path) {
        await s3Helper.deleteFile(user.file_path);
      }

      if (file) {
        const uploadResult = await s3Helper.uploadFile(
          file,
          "users/profile-photo",
          "public-read",
        );

        const imageUrl = new URL(uploadResult.Location);

        await user.update(
          { file_path: imageUrl.pathname.substring(1), url: imageUrl.href },
          { transaction },
        );
      } else {
        await user.update(
          {
            file_path: null,
            url: null,
          },
          { transaction },
        );
      }

      await transaction.commit();
      return this.response.success(
        user,
        200,
        "Successfully update photo profile",
      );
    } catch (error) {
      await transaction.rollback();
      return this.response.fail(error, 400);
    }
  }

  async changePassword(user: User, changePasswordDto: ChangePasswordDto) {
    const transaction = await this.sequelize.transaction();
    try {
      await user.reload({ attributes: { include: ["password"] } });

      const isValid = await Bun.password.verify(
        changePasswordDto.old_password,
        user.password.replace(/\$2y\$|\$2a\$/, "$2b$"),
      );

      if (!isValid) {
        return this.response.fail("Invalid old password", 400);
      }

      changePasswordDto.new_password = await Bun.password.hash(
        changePasswordDto.new_password,
        {
          algorithm: "bcrypt",
          cost: 10,
        },
      );

      await user.update(
        { password: changePasswordDto.new_password },
        { transaction },
      );
      await transaction.commit();
      return this.response.success(user, 200, "Successfully change password");
    } catch (error) {
      await transaction.rollback();
      return this.response.fail(error, 400);
    }
  }

  async remove(user: User, currentUser: User) {
    this.assertAdmin(currentUser);
    if (user.role !== UserRoleEnum.USER) {
      throw new NotFoundException("Employee account not found");
    }
    await user.destroy();
    return this.response.success({}, 200, "Successfully delete user");
  }
}
