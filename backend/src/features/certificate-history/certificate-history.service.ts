import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/sequelize";
import { Transaction } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { QueryBuilderHelper } from "src/cores/helpers/query-builder.helper";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { S3Helper } from "src/cores/helpers/s3.helper";
import { ApprovalService } from "../approval/approval.service";
import { User } from "../user/entities/user.entity";
import UserRoleEnum from "../user/enums/user-role.enum";
import { CreateCertificateHistoryDto } from "./dto/create-certificate-history.dto";
import { UpdateCertificateHistoryDto } from "./dto/update-certificate-history.dto";
import { CertificateHistory } from "./entities/certificate-history.entity";

@Injectable()
export class CertificateHistoryService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @Inject(ApprovalService) private readonly approvalService: ApprovalService,
    @InjectModel(CertificateHistory)
    private readonly certificateHistoryModel: typeof CertificateHistory,
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  // 404 (not 403) so we don't reveal which ids exist
  private assertOwner(certificateHistory: CertificateHistory, user: User) {
    if (String(certificateHistory.user_id) !== String(user.id)) {
      throw new NotFoundException("Certificate history not found");
    }
  }

  private async safeRollback(transaction: Transaction) {
    if (!(transaction as any).finished) {
      await transaction.rollback();
    }
  }

  private async notifyAdmins(
    certificateHistory: CertificateHistory,
    user: User,
    title: string,
    action: string,
  ) {
    try {
      const admins = await this.userModel.findAll({
        where: { role: UserRoleEnum.ADMIN },
        attributes: ["id"],
      });

      await Promise.all(
        admins.map((admin) =>
          this.eventEmitter.emitAsync("notification", ["system"], {
            type: "CERTIFICATE_HISTORY",
            data: { id: certificateHistory.id },
            notified_user_id: admin.id,
            message: `${user.name || "Seorang karyawan"} telah ${action} sertifikat ${certificateHistory.certificate_name}.`,
            title,
          }),
        ),
      );
    } catch (error) {
      console.error(
        "[CertificateHistory.notifyAdmins] Failed to notify admins",
        error,
      );
    }
  }

  async uploadCertificate(file: Express.Multer.File) {
    if (!file) {
      return this.response.fail("Certificate file is required", 400);
    }

    try {
      const s3Helper = new S3Helper();
      const uploadResult = await s3Helper.uploadFile(
        file,
        "certificate-history",
        "public-read",
      );
      const fileUrl = new URL(uploadResult.Location);

      return this.response.success(
        {
          url: fileUrl.href,
          file_path: fileUrl.pathname.substring(1),
        },
        200,
        "Successfully upload certificate",
      );
    } catch (error) {
      console.error("[CertificateHistory.uploadCertificate]", error);
      return this.response.fail(error, 400);
    }
  }

  async create(
    createCertificateHistoryDto: CreateCertificateHistoryDto,
    user: User,
  ) {
    const transaction = await this.sequelize.transaction();

    try {
      const certificateHistory = await this.certificateHistoryModel.create(
        {
          ...createCertificateHistoryDto,
          user_id: user.id,
          created_by: user.id,
        },
        { transaction },
      );

      const approvalRequest = await this.approvalService.submit(
        "CERTIFICATE_HISTORY",
        certificateHistory.id,
        user,
        certificateHistory.get({ plain: true }) as Record<string, unknown>,
        transaction,
      );

      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "certificate history");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(
          certificateHistory,
          approvalRequest,
        ),
        201,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[CertificateHistory.create]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const queryBuilder = new QueryBuilderHelper(
        this.certificateHistoryModel,
        query,
      );

      if (user.role !== UserRoleEnum.ADMIN) {
        queryBuilder.where({ user_id: user.id });
      }

      const { count, data } = await queryBuilder.getResult();

      return this.response.success(
        { count, certificate_histories: data },
        200,
        "Successfully get certificate histories",
      );
    } catch (error) {
      console.error("[CertificateHistory.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findOne(certificateHistory: CertificateHistory, user: User) {
    if (user.role !== UserRoleEnum.ADMIN) {
      this.assertOwner(certificateHistory, user);
    }

    return this.response.success(
      certificateHistory,
      200,
      "Successfully get certificate history",
    );
  }

  async update(
    certificateHistory: CertificateHistory,
    updateCertificateHistoryDto: UpdateCertificateHistoryDto,
    user: User,
  ) {
    this.assertOwner(certificateHistory, user);
    await this.approvalService.assertNotPending("CERTIFICATE_HISTORY", certificateHistory.id);

    const transaction = await this.sequelize.transaction();

    try {
      const snapshot = {
        ...certificateHistory.get({ plain: true }),
        ...updateCertificateHistoryDto,
      } as Record<string, unknown>;
      const approvalRequest = await this.approvalService.submitUpdate(
        "CERTIFICATE_HISTORY", certificateHistory.id, user,
        certificateHistory.get({ plain: true }) as Record<string, unknown>, snapshot, transaction,
      );
      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "certificate history");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(snapshot, approvalRequest),
        202,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[CertificateHistory.update]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async remove(certificateHistory: CertificateHistory, user: User) {
    this.assertOwner(certificateHistory, user);
    await this.approvalService.assertNotPending("CERTIFICATE_HISTORY", certificateHistory.id);

    const transaction = await this.sequelize.transaction();

    try {
      await certificateHistory.destroy({ transaction }); // soft delete
      await transaction.commit();

      return this.response.success(
        {},
        200,
        "Successfully delete certificate history",
      );
    } catch (error) {
      console.error("[CertificateHistory.remove]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }
}
