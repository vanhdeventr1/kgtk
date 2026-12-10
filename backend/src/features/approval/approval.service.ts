import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Inject,
  NotFoundException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/sequelize";
import { Transaction } from "sequelize";
import { Op } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { User } from "src/features/user/entities/user.entity";
import UserRoleEnum from "src/features/user/enums/user-role.enum";
import { AchievementHistory } from "src/features/achievement-history/entities/achievement-history.entity";
import { CertificateHistory } from "src/features/certificate-history/entities/certificate-history.entity";
import { EducationHistory } from "src/features/education-history/entities/education-history.entity";
import { FamilyHistory } from "src/features/family-history/entities/family-history.entity";
import { OrganizationHistory } from "src/features/organization-history/entities/organization-history.entity";
import { PositionAssignment } from "src/features/position-assignment/entities/position-assignment.entity";
import { ProfessionHistory } from "src/features/profession-history/entities/profession-history.entity";
import { WorkAssignment } from "src/features/work-assignment/entities/work-assignment.entity";
import { ApprovalRequest } from "./entities/approval-request.entity";
import { ApprovalStatus } from "./enums/approval-status.enum";

@Injectable()
export class ApprovalService {
  constructor(
    @InjectModel(ApprovalRequest)
    private readonly approvalModel: typeof ApprovalRequest,
    @InjectModel(User)
    private readonly userModel: typeof User,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
  ) {}

  private assertAdmin(user: User) {
    if (user?.role !== UserRoleEnum.ADMIN) {
      throw new ForbiddenException("Only admins can review approval requests");
    }
  }

  private getEntityLabel(entityType: string) {
    const labels: Record<string, string> = {
      EMPLOYEE_HISTORY: "riwayat kepegawaian",
      FAMILY_HISTORY: "riwayat keluarga",
      CERTIFICATE_HISTORY: "sertifikat",
      EDUCATION_HISTORY: "riwayat pendidikan",
      PROFESSION_HISTORY: "riwayat profesi",
      ACHIEVEMENT_HISTORY: "riwayat prestasi",
      ORGANIZATION_HISTORY: "riwayat organisasi",
      POSITION_ASSIGNMENT: "penugasan posisi",
      WORK_ASSIGNMENT: "penugasan kerja",
    };

    return labels[entityType] ?? "data baru";
  }

  private parseSnapshot(snapshot: unknown) {
    if (typeof snapshot !== "string") return snapshot;

    try {
      return JSON.parse(snapshot);
    } catch {
      return snapshot;
    }
  }

  async submit(
    entityType: string,
    entityId: number,
    user: User,
    recordSnapshot: Record<string, unknown>,
    transaction: Transaction,
  ) {
    const isAdmin = user.role === UserRoleEnum.ADMIN;
    return this.approvalModel.create(
      {
        entity_type: entityType,
        entity_id: entityId,
        submitted_by: user.id,
        status: isAdmin ? ApprovalStatus.APPROVED : ApprovalStatus.PENDING,
        record_snapshot: recordSnapshot,
        reviewed_by: isAdmin ? user.id : null,
        reviewed_at: isAdmin ? new Date() : null,
      },
      { transaction },
    );
  }

  async submitUpdate(
    entityType: string,
    entityId: number,
    user: User,
    oldSnapshot: Record<string, unknown>,
    changes: Record<string, unknown>,
    transaction: Transaction,
  ) {
    const requestData = {
      submitted_by: user.id,
      status: ApprovalStatus.PENDING,
      record_snapshot: {
        __approval_action: "UPDATE",
        __old_data: oldSnapshot,
        __new_data: changes,
      },
      note: null,
      reviewed_by: null,
      reviewed_at: null,
    };
    const existingRequest = await this.approvalModel.findOne({
      where: { entity_type: entityType, entity_id: entityId },
      transaction,
    });

    if (existingRequest) {
      if (existingRequest.status === ApprovalStatus.PENDING) {
        throw new ConflictException(
          "Pengajuan data ini masih menunggu persetujuan admin. Silakan tunggu keputusan admin.",
        );
      }

      await existingRequest.update(requestData, { transaction });
      return existingRequest;
    }

    return this.approvalModel.create(
      { entity_type: entityType, entity_id: entityId, ...requestData },
      { transaction },
    );
  }

  getSubmissionResponseData(record: any, request: ApprovalRequest) {
    const recordData = record?.get ? record.get({ plain: true }) : record;
    return {
      ...recordData,
      approval_id: request.id,
      approval_status: request.status,
      approval_message:
        request.status === ApprovalStatus.PENDING
          ? "Menunggu persetujuan admin"
          : "Disetujui",
    };
  }

  getSubmissionResponseMessage(request: ApprovalRequest) {
    return request.status === ApprovalStatus.PENDING
      ? "Data berhasil dikirim dan menunggu persetujuan admin"
      : "Data berhasil disimpan";
  }

  async notifyAdmins(request: ApprovalRequest, recordName: string) {
    if (request.status !== ApprovalStatus.PENDING) return;
    const entityLabel = this.getEntityLabel(request.entity_type) || recordName;
    const snapshot = this.parseSnapshot(request.record_snapshot) as any;
    const isUpdate = snapshot?.__approval_action === "UPDATE";

    try {
      const admins = await this.userModel.findAll({
        where: { role: UserRoleEnum.ADMIN },
        attributes: ["id"],
      });

      await Promise.all(
        admins.map((admin) =>
          this.eventEmitter.emitAsync("notification", ["system"], {
            type: "APPROVAL_REQUEST",
            data: {
              id: request.id,
              entity_type: request.entity_type,
              entity_id: request.entity_id,
            },
            notified_user_id: admin.id,
            message: isUpdate
              ? `Perubahan ${entityLabel} menunggu persetujuan admin.`
              : `Pengajuan ${entityLabel} baru menunggu persetujuan admin.`,
            title: isUpdate
              ? "Perubahan data menunggu persetujuan"
              : "Pengajuan baru menunggu persetujuan",
          }),
        ),
      );
    } catch (error) {
      console.error("[ApprovalService.notifyAdmins]", error);
    }
  }

  async assertNotPending(entityType: string, entityId: number) {
    const pendingRequest = await this.approvalModel.findOne({
      where: {
        entity_type: entityType,
        entity_id: entityId,
        status: ApprovalStatus.PENDING,
      },
    });

    if (pendingRequest) {
      throw new ConflictException(
        "Pengajuan data ini masih menunggu persetujuan admin. Anda belum dapat mengubah atau menghapusnya. Silakan tunggu keputusan admin.",
      );
    }
  }

  async findPending(user: User) {
    this.assertAdmin(user);

    const requests = await this.approvalModel.findAll({
      where: { status: ApprovalStatus.PENDING },
      include: [{ association: "submitter", attributes: ["id", "name", "email", "username"] }],
      order: [["created_at", "ASC"]],
    });

    if (!requests.length) {
      return this.response.success([], 200, "Pending approval requests");
    }

    const entityConditions = requests.map((request) => ({
      entity_type: request.entity_type,
      entity_id: request.entity_id,
    }));
    const history = await this.approvalModel.findAll({
      where: { [Op.or]: entityConditions },
      order: [["created_at", "DESC"]],
    });

    const result = requests.map((request) => {
      const related = history.filter(
        (entry) => entry.entity_type === request.entity_type &&
          Number(entry.entity_id) === Number(request.entity_id),
      );
      const previousApproved = related.find(
        (entry) => entry.id !== request.id && entry.status === ApprovalStatus.APPROVED,
      );
      const snapshot = this.parseSnapshot(request.record_snapshot) as any;
      const isUpdate = previousApproved || snapshot?.__approval_action === "UPDATE";
      return {
        ...request.get({ plain: true }),
        submitter: request.submitter?.get({ plain: true }) ?? null,
        action: isUpdate ? "UPDATE" : "CREATE",
        old_data: this.parseSnapshot(
          previousApproved?.record_snapshot ?? snapshot?.__old_data ?? null,
        ),
        new_data: this.parseSnapshot(snapshot?.__new_data ?? snapshot),
      };
    });

    return this.response.success(result, 200, "Pending approval requests");
  }

  async findMine(user: User) {
    const requests = await this.approvalModel.findAll({
      where: { submitted_by: user.id },
      order: [["created_at", "DESC"]],
    });

    return this.response.success(requests, 200, "Your approval requests");
  }

  async approve(id: number, user: User, note?: string) {
    return this.review(id, user, ApprovalStatus.APPROVED, note);
  }

  async reject(id: number, user: User, note?: string) {
    if (!note?.trim()) {
      throw new BadRequestException("A note is required when rejecting data");
    }
    return this.review(id, user, ApprovalStatus.REJECTED, note);
  }

  async requestRevision(id: number, user: User, note?: string) {
    if (!note?.trim()) {
      throw new BadRequestException("A note is required when requesting a revision");
    }
    return this.review(id, user, ApprovalStatus.REVISION, note);
  }

  private async review(
    id: number,
    user: User,
    status: ApprovalStatus,
    note?: string,
  ) {
    this.assertAdmin(user);

    const transaction = await this.sequelize.transaction();
    let request: ApprovalRequest;
    try {
      request = await this.approvalModel.findByPk(id, { transaction });
      if (!request) throw new NotFoundException("Approval request not found");
      if (request.status !== ApprovalStatus.PENDING) {
        throw new BadRequestException("Approval request has already been reviewed");
      }

      if (status === ApprovalStatus.APPROVED) {
        const previousApproved = await this.approvalModel.findOne({
          where: {
            entity_type: request.entity_type,
            entity_id: request.entity_id,
            status: ApprovalStatus.APPROVED,
          },
          transaction,
        });

        const requestSnapshot = this.parseSnapshot(request.record_snapshot) as any;
        const isUpdateRequest =
          previousApproved || requestSnapshot?.__approval_action === "UPDATE";

        if (isUpdateRequest) {
          const entityModels: Record<string, any> = {
            FAMILY_HISTORY: FamilyHistory,
            CERTIFICATE_HISTORY: CertificateHistory,
            EDUCATION_HISTORY: EducationHistory,
            PROFESSION_HISTORY: ProfessionHistory,
            ACHIEVEMENT_HISTORY: AchievementHistory,
            ORGANIZATION_HISTORY: OrganizationHistory,
            POSITION_ASSIGNMENT: PositionAssignment,
            WORK_ASSIGNMENT: WorkAssignment,
          };
          const entityModel = entityModels[request.entity_type];
          if (!entityModel) {
            throw new BadRequestException(`Unsupported update approval type: ${request.entity_type}`);
          }

          const entity = await entityModel.findByPk(request.entity_id, { transaction });
          if (!entity) throw new NotFoundException("Submitted record not found");

          const changes = requestSnapshot?.__approval_action === "UPDATE"
            ? requestSnapshot.__new_data
            : requestSnapshot;
          if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
            throw new BadRequestException("Invalid update approval data");
          }
          const { id, user_id, created_at, updated_at, deleted_at, ...updateData } = changes as Record<string, unknown>;
          await entity.update(updateData, { transaction });
          await request.update({ record_snapshot: entity.get({ plain: true }) }, { transaction });
        }
      }

      await request.update(
        {
          status,
          note: note?.trim() || null,
          reviewed_by: user.id,
          reviewed_at: new Date(),
        },
        { transaction },
      );
      await transaction.commit();
    } catch (error) {
      if (!(transaction as any).finished) await transaction.rollback();
      throw error;
    }

    await this.notifySubmitter(request);
    return this.response.success(request, 200, `Request ${status.toLowerCase()}`);
  }

  private async notifySubmitter(request: ApprovalRequest) {
    const approved = request.status === ApprovalStatus.APPROVED;
    const decision = approved
      ? "disetujui"
      : request.status === ApprovalStatus.REVISION
        ? "memerlukan revisi"
        : "ditolak";
    const entityLabel = this.getEntityLabel(request.entity_type);
    const noteText = request.note ? ` Catatan admin: ${request.note}` : "";

    try {
      await this.eventEmitter.emitAsync("notification", ["system"], {
        type: "APPROVAL_DECISION",
        data: {
          id: request.id,
          entity_type: request.entity_type,
          entity_id: request.entity_id,
          status: request.status,
          note: request.note,
        },
        notified_user_id: request.submitted_by,
        message: `Pengajuan ${entityLabel} Anda telah ${decision}.${noteText}`,
        title: `Pengajuan ${decision}`,
      });
    } catch (error) {
      console.error("[ApprovalService.notifySubmitter]", error);
    }
  }
}
