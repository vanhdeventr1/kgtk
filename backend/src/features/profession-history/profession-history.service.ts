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
import { CreateProfessionHistoryDto } from "./dto/create-profession-history.dto";
import { UpdateProfessionHistoryDto } from "./dto/update-profession-history.dto";
import { ProfessionHistory } from "./entities/profession-history.entity";

@Injectable()
export class ProfessionHistoryService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @Inject(ApprovalService) private readonly approvalService: ApprovalService,
    @InjectModel(ProfessionHistory)
    private readonly professionHistoryModel: typeof ProfessionHistory,
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  // 404 (not 403) so we don't reveal which ids exist
  private assertOwner(professionHistory: ProfessionHistory, user: User) {
    if (String(professionHistory.user_id) !== String(user.id)) {
      throw new NotFoundException("Profession history not found");
    }
  }

  private async safeRollback(transaction: Transaction) {
    if (!(transaction as any).finished) {
      await transaction.rollback();
    }
  }

  private async notifyAdmins(
    professionHistory: ProfessionHistory,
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
            type: "PROFESSION_HISTORY",
            data: { id: professionHistory.id },
            notified_user_id: admin.id,
            message: `${user.name || "Seorang karyawan"} telah ${action} riwayat profesi ${professionHistory.profession_name}.`,
            title,
          }),
        ),
      );
    } catch (error) {
      console.error(
        "[ProfessionHistory.notifyAdmins] Failed to notify admins",
        error,
      );
    }
  }

  async uploadProfessionDocument(file: Express.Multer.File) {
    if (!file) {
      return this.response.fail("Profession document file is required", 400);
    }

    try {
      const s3Helper = new S3Helper();
      const uploadResult = await s3Helper.uploadFile(
        file,
        "profession-history",
        "public-read",
      );
      const fileUrl = new URL(uploadResult.Location);

      return this.response.success(
        {
          url: fileUrl.href,
          file_path: fileUrl.pathname.substring(1),
        },
        200,
        "Successfully upload profession document",
      );
    } catch (error) {
      console.error("[ProfessionHistory.uploadProfessionDocument]", error);
      return this.response.fail(error, 400);
    }
  }

  async create(
    createProfessionHistoryDto: CreateProfessionHistoryDto,
    user: User,
  ) {
    const transaction = await this.sequelize.transaction();

    try {
      const professionHistory = await this.professionHistoryModel.create(
        { ...createProfessionHistoryDto, user_id: user.id },
        { transaction },
      );

      const approvalRequest = await this.approvalService.submit(
        "PROFESSION_HISTORY",
        professionHistory.id,
        user,
        professionHistory.get({ plain: true }) as Record<string, unknown>,
        transaction,
      );

      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "profession history");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(
          professionHistory,
          approvalRequest,
        ),
        201,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[ProfessionHistory.create]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const queryBuilder = new QueryBuilderHelper(
        this.professionHistoryModel,
        query,
      );

      if (user.role !== UserRoleEnum.ADMIN) {
        queryBuilder.where({ user_id: user.id });
      }

      const { count, data } = await queryBuilder.getResult();

      return this.response.success(
        { count, profession_histories: data },
        200,
        "Successfully get profession histories",
      );
    } catch (error) {
      console.error("[ProfessionHistory.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findOne(professionHistory: ProfessionHistory, user: User) {
    if (user.role !== UserRoleEnum.ADMIN) {
      this.assertOwner(professionHistory, user);
    }

    return this.response.success(
      professionHistory,
      200,
      "Successfully get profession history",
    );
  }

  async update(
    professionHistory: ProfessionHistory,
    updateProfessionHistoryDto: UpdateProfessionHistoryDto,
    user: User,
  ) {
    this.assertOwner(professionHistory, user);
    await this.approvalService.assertNotPending("PROFESSION_HISTORY", professionHistory.id);

    const transaction = await this.sequelize.transaction();

    try {
      const snapshot = {
        ...professionHistory.get({ plain: true }),
        ...updateProfessionHistoryDto,
      } as Record<string, unknown>;
      const approvalRequest = await this.approvalService.submitUpdate(
        "PROFESSION_HISTORY", professionHistory.id, user,
        professionHistory.get({ plain: true }) as Record<string, unknown>, snapshot, transaction,
      );
      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "profession history");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(snapshot, approvalRequest),
        202,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[ProfessionHistory.update]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async remove(professionHistory: ProfessionHistory, user: User) {
    this.assertOwner(professionHistory, user);
    await this.approvalService.assertNotPending("PROFESSION_HISTORY", professionHistory.id);

    const transaction = await this.sequelize.transaction();

    try {
      await professionHistory.destroy({ transaction }); // soft delete
      await transaction.commit();

      return this.response.success(
        {},
        200,
        "Successfully delete profession history",
      );
    } catch (error) {
      console.error("[ProfessionHistory.remove]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }
}
