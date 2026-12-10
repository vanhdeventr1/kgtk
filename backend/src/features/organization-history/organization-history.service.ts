import {
  BadRequestException,
  Injectable,
  Inject,
  NotFoundException,
} from "@nestjs/common";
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
import { CreateOrganizationHistoryDto } from "./dto/create-organization-history.dto";
import { UpdateOrganizationHistoryDto } from "./dto/update-organization-history.dto";
import { OrganizationHistory } from "./entities/organization-history.entity";

@Injectable()
export class OrganizationHistoryService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @Inject(ApprovalService) private readonly approvalService: ApprovalService,
    @InjectModel(OrganizationHistory)
    private readonly organizationHistoryModel: typeof OrganizationHistory,
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  // 404 (not 403) so we don't reveal which ids exist
  private assertOwner(organizationHistory: OrganizationHistory, user: User) {
    if (String(organizationHistory.user_id) !== String(user.id)) {
      throw new NotFoundException("Organization history not found");
    }
  }

  private async safeRollback(transaction: Transaction) {
    if (!(transaction as any).finished) {
      await transaction.rollback();
    }
  }

  private async notifyAdmins(
    organizationHistory: OrganizationHistory,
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
            type: "ORGANIZATION_HISTORY",
            data: { id: organizationHistory.id },
            notified_user_id: admin.id,
            message: `${user.name || "Seorang karyawan"} telah ${action} riwayat organisasi ${organizationHistory.organization_name}.`,
            title,
          }),
        ),
      );
    } catch (error) {
      console.error(
        "[OrganizationHistory.notifyAdmins] Failed to notify admins",
        error,
      );
    }
  }

  async uploadOrganizationDocumentBeforeCreate(file: Express.Multer.File) {
    if (!file) {
      return this.response.fail("Organization document file is required", 400);
    }

    try {
      const s3Helper = new S3Helper();
      const uploadResult = await s3Helper.uploadFile(
        file,
        "organization-history",
        "public-read",
      );
      const fileUrl = new URL(uploadResult.Location);

      return this.response.success(
        { url: fileUrl.href, file_path: fileUrl.pathname.substring(1) },
        200,
        "Successfully upload organization document",
      );
    } catch (error) {
      console.error(
        "[OrganizationHistory.uploadOrganizationDocumentBeforeCreate]",
        error,
      );
      return this.response.fail(error, 400);
    }
  }

  async uploadOrganizationDocument(
    organizationHistory: OrganizationHistory,
    user: User,
    file: Express.Multer.File,
  ) {
    this.assertOwner(organizationHistory, user);
    await this.approvalService.assertNotPending("ORGANIZATION_HISTORY", organizationHistory.id);

    if (!file) {
      return this.response.fail("Organization document file is required", 400);
    }

    const s3Helper = new S3Helper();
    let uploadedFilePath: string | undefined;
    const previousFilePath = organizationHistory.file_path;

    try {
      const uploadResult = await s3Helper.uploadFile(
        file,
        "organization-history",
        "public-read",
      );
      const fileUrl = new URL(uploadResult.Location);
      uploadedFilePath = fileUrl.pathname.substring(1);

      const transaction = await this.sequelize.transaction();
      try {
        await organizationHistory.update(
          { url: fileUrl.href, file_path: uploadedFilePath },
          { transaction },
        );
        await transaction.commit();
      } catch (error) {
        await this.safeRollback(transaction);
        throw error;
      }

      if (previousFilePath && previousFilePath !== uploadedFilePath) {
        try {
          await s3Helper.deleteFile(previousFilePath);
        } catch (error) {
          console.error(
            "[OrganizationHistory.upload] Failed to delete previous document",
            error,
          );
        }
      }

      await this.notifyAdmins(
        organizationHistory,
        user,
        "Organization History Document Updated",
        "memperbarui dokumen riwayat organisasi",
      );

      return this.response.success(
        { url: fileUrl.href, file_path: uploadedFilePath },
        200,
        "Successfully upload organization document",
      );
    } catch (error) {
      if (uploadedFilePath) {
        try {
          await s3Helper.deleteFile(uploadedFilePath);
        } catch (cleanupError) {
          console.error(
            "[OrganizationHistory.upload] Failed to clean up uploaded document",
            cleanupError,
          );
        }
      }
      console.error("[OrganizationHistory.uploadOrganizationDocument]", error);
      return this.response.fail(error, 400);
    }
  }

  async create(
    createOrganizationHistoryDto: CreateOrganizationHistoryDto,
    user: User,
  ) {
    const transaction = await this.sequelize.transaction();

    try {
      const organizationHistory = await this.organizationHistoryModel.create(
        { ...createOrganizationHistoryDto, user_id: user.id },
        { transaction },
      );

      const approvalRequest = await this.approvalService.submit(
        "ORGANIZATION_HISTORY",
        organizationHistory.id,
        user,
        organizationHistory.get({ plain: true }) as Record<string, unknown>,
        transaction,
      );

      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "organization history");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(
          organizationHistory,
          approvalRequest,
        ),
        201,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[OrganizationHistory.create]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const queryBuilder = new QueryBuilderHelper(
        this.organizationHistoryModel,
        query,
      );

      if (user.role !== UserRoleEnum.ADMIN) {
        queryBuilder.where({ user_id: user.id });
      }

      const { count, data } = await queryBuilder.getResult();

      return this.response.success(
        { count, organization_histories: data },
        200,
        "Successfully get organization histories",
      );
    } catch (error) {
      console.error("[OrganizationHistory.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findOne(organizationHistory: OrganizationHistory, user: User) {
    if (user.role !== UserRoleEnum.ADMIN) {
      this.assertOwner(organizationHistory, user);
    }

    return this.response.success(
      organizationHistory,
      200,
      "Successfully get organization history",
    );
  }

  async update(
    organizationHistory: OrganizationHistory,
    updateOrganizationHistoryDto: UpdateOrganizationHistoryDto,
    user: User,
  ) {
    this.assertOwner(organizationHistory, user);
    await this.approvalService.assertNotPending("ORGANIZATION_HISTORY", organizationHistory.id);

    // Compare against the saved dates when only one of them is sent.
    // Outside try/catch so the message reaches the client.
    const start = new Date(
      updateOrganizationHistoryDto.start_date ?? organizationHistory.start_date,
    );
    const end = new Date(
      updateOrganizationHistoryDto.end_date ?? organizationHistory.end_date,
    );

    if (end < start) {
      throw new BadRequestException("end_date must not be before start_date");
    }

    const transaction = await this.sequelize.transaction();

    try {
      const snapshot = {
        ...organizationHistory.get({ plain: true }),
        ...updateOrganizationHistoryDto,
      } as Record<string, unknown>;
      const approvalRequest = await this.approvalService.submitUpdate(
        "ORGANIZATION_HISTORY", organizationHistory.id, user,
        organizationHistory.get({ plain: true }) as Record<string, unknown>, snapshot, transaction,
      );
      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "organization history");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(snapshot, approvalRequest),
        202,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[OrganizationHistory.update]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async remove(organizationHistory: OrganizationHistory, user: User) {
    this.assertOwner(organizationHistory, user);
    await this.approvalService.assertNotPending("ORGANIZATION_HISTORY", organizationHistory.id);

    const transaction = await this.sequelize.transaction();

    try {
      await organizationHistory.destroy({ transaction }); // soft delete
      await transaction.commit();

      return this.response.success(
        {},
        200,
        "Successfully delete organization history",
      );
    } catch (error) {
      console.error("[OrganizationHistory.remove]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }
}
