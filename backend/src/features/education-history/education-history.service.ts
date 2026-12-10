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
import { CreateEducationHistoryDto } from "./dto/create-education-history.dto";
import { UpdateEducationHistoryDto } from "./dto/update-education-history.dto";
import { EducationHistory } from "./entities/education-history.entity";

@Injectable()
export class EducationHistoryService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @Inject(ApprovalService) private readonly approvalService: ApprovalService,
    @InjectModel(EducationHistory)
    private readonly educationHistoryModel: typeof EducationHistory,
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  // 404 (not 403) so we don't reveal which ids exist
  private assertOwner(educationHistory: EducationHistory, user: User) {
    if (String(educationHistory.user_id) !== String(user.id)) {
      throw new NotFoundException("Education history not found");
    }
  }

  private async safeRollback(transaction: Transaction) {
    if (!(transaction as any).finished) {
      await transaction.rollback();
    }
  }

  private async notifyAdmins(
    educationHistory: EducationHistory,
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
            type: "EDUCATION_HISTORY",
            data: { id: educationHistory.id },
            notified_user_id: admin.id,
            message: `${user.name || "Seorang karyawan"} telah ${action} riwayat pendidikan ${educationHistory.institution_name}.`,
            title,
          }),
        ),
      );
    } catch (error) {
      console.error(
        "[EducationHistory.notifyAdmins] Failed to notify admins",
        error,
      );
    }
  }

  async uploadEducationDocument(file: Express.Multer.File) {
    if (!file) {
      return this.response.fail("Education document file is required", 400);
    }

    if (!["application/pdf", "image/jpeg"].includes(file.mimetype)) {
      return this.response.fail("Education document must be a PDF or JPG file", 400);
    }
    if (file.size > 10 * 1024 * 1024) {
      return this.response.fail("Education document must not exceed 10 MB", 400);
    }

    try {
      const s3Helper = new S3Helper();
      const uploadResult = await s3Helper.uploadFile(
        file,
        "education-history",
        "public-read",
      );
      const fileUrl = new URL(uploadResult.Location);

      return this.response.success(
        {
          url: fileUrl.href,
          file_path: fileUrl.pathname.substring(1),
        },
        200,
        "Successfully upload education document",
      );
    } catch (error) {
      console.error("[EducationHistory.uploadEducationDocument]", error);
      return this.response.fail(error, 400);
    }
  }

  async create(
    createEducationHistoryDto: CreateEducationHistoryDto,
    user: User,
  ) {
    const transaction = await this.sequelize.transaction();

    try {
      const educationHistory = await this.educationHistoryModel.create(
        { ...createEducationHistoryDto, user_id: user.id },
        { transaction },
      );

      const approvalRequest = await this.approvalService.submit(
        "EDUCATION_HISTORY",
        educationHistory.id,
        user,
        educationHistory.get({ plain: true }) as Record<string, unknown>,
        transaction,
      );

      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "education history");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(
          educationHistory,
          approvalRequest,
        ),
        201,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[EducationHistory.create]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const queryBuilder = new QueryBuilderHelper(
        this.educationHistoryModel,
        query,
      );

      if (user.role !== UserRoleEnum.ADMIN) {
        queryBuilder.where({ user_id: user.id });
      }

      const { count, data } = await queryBuilder.getResult();

      return this.response.success(
        { count, education_histories: data },
        200,
        "Successfully get education histories",
      );
    } catch (error) {
      console.error("[EducationHistory.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findOne(educationHistory: EducationHistory, user: User) {
    if (user.role !== UserRoleEnum.ADMIN) {
      this.assertOwner(educationHistory, user);
    }

    return this.response.success(
      educationHistory,
      200,
      "Successfully get education history",
    );
  }

  async update(
    educationHistory: EducationHistory,
    updateEducationHistoryDto: UpdateEducationHistoryDto,
    user: User,
  ) {
    this.assertOwner(educationHistory, user);
    await this.approvalService.assertNotPending("EDUCATION_HISTORY", educationHistory.id);

    const transaction = await this.sequelize.transaction();

    try {
      const snapshot = {
        ...educationHistory.get({ plain: true }),
        ...updateEducationHistoryDto,
      } as Record<string, unknown>;
      const approvalRequest = await this.approvalService.submitUpdate(
        "EDUCATION_HISTORY", educationHistory.id, user,
        educationHistory.get({ plain: true }) as Record<string, unknown>, snapshot, transaction,
      );
      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "education history");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(snapshot, approvalRequest),
        202,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[EducationHistory.update]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async remove(educationHistory: EducationHistory, user: User) {
    this.assertOwner(educationHistory, user);
    await this.approvalService.assertNotPending("EDUCATION_HISTORY", educationHistory.id);

    const transaction = await this.sequelize.transaction();

    try {
      await educationHistory.destroy({ transaction }); // soft delete
      await transaction.commit();

      return this.response.success(
        {},
        200,
        "Successfully delete education history",
      );
    } catch (error) {
      console.error("[EducationHistory.remove]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }
}
