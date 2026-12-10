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
import { CreateAchievementHistoryDto } from "./dto/create-achievement-history.dto";
import { UpdateAchievementHistoryDto } from "./dto/update-achievement-history.dto";
import { AchievementHistory } from "./entities/achievement-history.entity";

@Injectable()
export class AchievementHistoryService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @Inject(ApprovalService) private readonly approvalService: ApprovalService,
    @InjectModel(AchievementHistory)
    private readonly achievementHistoryModel: typeof AchievementHistory,
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  // 404 (not 403) so we don't reveal which ids exist
  private assertOwner(achievementHistory: AchievementHistory, user: User) {
    if (String(achievementHistory.user_id) !== String(user.id)) {
      throw new NotFoundException("Achievement history not found");
    }
  }

  private async safeRollback(transaction: Transaction) {
    if (!(transaction as any).finished) {
      await transaction.rollback();
    }
  }

  private async notifyAdmins(
    achievementHistory: AchievementHistory,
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
            type: "ACHIEVEMENT_HISTORY",
            data: { id: achievementHistory.id },
            notified_user_id: admin.id,
            message: `${user.name || "Seorang karyawan"} telah ${action} penghargaan ${achievementHistory.award_name}.`,
            title,
          }),
        ),
      );
    } catch (error) {
      console.error(
        "[AchievementHistory.notifyAdmins] Failed to notify admins",
        error,
      );
    }
  }

  async uploadAchievementDocument(file: Express.Multer.File) {
    if (!file) {
      return this.response.fail("Achievement document file is required", 400);
    }

    try {
      const s3Helper = new S3Helper();
      const uploadResult = await s3Helper.uploadFile(
        file,
        "achievement-history",
        "public-read",
      );
      const fileUrl = new URL(uploadResult.Location);

      return this.response.success(
        {
          url: fileUrl.href,
          file_path: fileUrl.pathname.substring(1),
        },
        200,
        "Successfully upload achievement document",
      );
    } catch (error) {
      console.error("[AchievementHistory.uploadAchievementDocument]", error);
      return this.response.fail(error, 400);
    }
  }

  async create(
    createAchievementHistoryDto: CreateAchievementHistoryDto,
    user: User,
  ) {
    const transaction = await this.sequelize.transaction();

    try {
      const achievementHistory = await this.achievementHistoryModel.create(
        { ...createAchievementHistoryDto, user_id: user.id },
        { transaction },
      );

      const approvalRequest = await this.approvalService.submit(
        "ACHIEVEMENT_HISTORY",
        achievementHistory.id,
        user,
        achievementHistory.get({ plain: true }) as Record<string, unknown>,
        transaction,
      );

      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "achievement history");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(
          achievementHistory,
          approvalRequest,
        ),
        201,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[AchievementHistory.create]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const queryBuilder = new QueryBuilderHelper(
        this.achievementHistoryModel,
        query,
      );

      if (user.role !== UserRoleEnum.ADMIN) {
        queryBuilder.where({ user_id: user.id });
      }

      const { count, data } = await queryBuilder.getResult();

      return this.response.success(
        { count, achievement_histories: data },
        200,
        "Successfully get achievement histories",
      );
    } catch (error) {
      console.error("[AchievementHistory.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findOne(achievementHistory: AchievementHistory, user: User) {
    if (user.role !== UserRoleEnum.ADMIN) {
      this.assertOwner(achievementHistory, user);
    }

    return this.response.success(
      achievementHistory,
      200,
      "Successfully get achievement history",
    );
  }

  async update(
    achievementHistory: AchievementHistory,
    updateAchievementHistoryDto: UpdateAchievementHistoryDto,
    user: User,
  ) {
    this.assertOwner(achievementHistory, user);
    await this.approvalService.assertNotPending("ACHIEVEMENT_HISTORY", achievementHistory.id);

    const transaction = await this.sequelize.transaction();

    try {
      const snapshot = {
        ...achievementHistory.get({ plain: true }),
        ...updateAchievementHistoryDto,
      } as Record<string, unknown>;
      const approvalRequest = await this.approvalService.submitUpdate(
        "ACHIEVEMENT_HISTORY", achievementHistory.id, user,
        achievementHistory.get({ plain: true }) as Record<string, unknown>, snapshot, transaction,
      );
      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "achievement history");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(snapshot, approvalRequest),
        202,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[AchievementHistory.update]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async remove(achievementHistory: AchievementHistory, user: User) {
    this.assertOwner(achievementHistory, user);
    await this.approvalService.assertNotPending("ACHIEVEMENT_HISTORY", achievementHistory.id);

    const transaction = await this.sequelize.transaction();

    try {
      await achievementHistory.destroy({ transaction }); // soft delete
      await transaction.commit();

      return this.response.success(
        {},
        200,
        "Successfully delete achievement history",
      );
    } catch (error) {
      console.error("[AchievementHistory.remove]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }
}
