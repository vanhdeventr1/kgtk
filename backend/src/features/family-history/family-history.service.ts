import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/sequelize";
import { Transaction } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { QueryBuilderHelper } from "src/cores/helpers/query-builder.helper";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { ApprovalService } from "../approval/approval.service";
import { User } from "../user/entities/user.entity";
import UserRoleEnum from "../user/enums/user-role.enum";
import { CreateFamilyHistoryDto } from "./dto/create-family-history.dto";
import { UpdateFamilyHistoryDto } from "./dto/update-family-history.dto";
import { FamilyHistory } from "./entities/family-history.entity";

@Injectable()
export class FamilyHistoryService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @Inject(ApprovalService) private readonly approvalService: ApprovalService,
    @InjectModel(FamilyHistory)
    private readonly familyHistoryModel: typeof FamilyHistory,
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  // 404 (not 403) so we don't reveal which ids exist
  private assertOwner(familyHistory: FamilyHistory, user: User) {
    if (String(familyHistory.user_id) !== String(user.id)) {
      throw new NotFoundException("Family history not found");
    }
  }

  private async safeRollback(transaction: Transaction) {
    if (!(transaction as any).finished) {
      await transaction.rollback();
    }
  }

  private async notifyAdmins(
    familyHistory: FamilyHistory,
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
            type: "FAMILY_HISTORY",
            data: { id: familyHistory.id },
            notified_user_id: admin.id,
            message: `${user.name || "Seorang karyawan"} telah ${action} data keluarga ${familyHistory.full_name}.`,
            title,
          }),
        ),
      );
    } catch (error) {
      console.error("[FamilyHistory.notifyAdmins] Failed to notify admins", error);
    }
  }

  async create(createFamilyHistoryDto: CreateFamilyHistoryDto, user: User) {
    const transaction = await this.sequelize.transaction();

    try {
      const familyHistory = await this.familyHistoryModel.create(
        { ...createFamilyHistoryDto, user_id: user.id },
        { transaction },
      );

      const approvalRequest = await this.approvalService.submit(
        "FAMILY_HISTORY",
        familyHistory.id,
        user,
        familyHistory.get({ plain: true }) as Record<string, unknown>,
        transaction,
      );

      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "family history");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(
          familyHistory,
          approvalRequest,
        ),
        201,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[FamilyHistory.create]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const queryBuilder = new QueryBuilderHelper(
        this.familyHistoryModel,
        query,
      );

      if (user.role !== UserRoleEnum.ADMIN) {
        queryBuilder.where({ user_id: user.id });
      }

      const { count, data } = await queryBuilder.getResult();

      return this.response.success(
        { count, family_histories: data },
        200,
        "Successfully get family histories",
      );
    } catch (error) {
      console.error("[FamilyHistory.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findOne(familyHistory: FamilyHistory, user: User) {
    if (user.role !== UserRoleEnum.ADMIN) {
      this.assertOwner(familyHistory, user);
    }

    return this.response.success(
      familyHistory,
      200,
      "Successfully get family history",
    );
  }

  async update(
    familyHistory: FamilyHistory,
    updateFamilyHistoryDto: UpdateFamilyHistoryDto,
    user: User,
  ) {
    this.assertOwner(familyHistory, user);

    const transaction = await this.sequelize.transaction();

    try {
      await familyHistory.update(updateFamilyHistoryDto, { transaction });
      await transaction.commit();

      await this.notifyAdmins(
        familyHistory,
        user,
        "Family History Updated",
        "memperbarui",
      );

      return this.response.success(
        familyHistory,
        200,
        "Successfully update family history",
      );
    } catch (error) {
      console.error("[FamilyHistory.update]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async remove(familyHistory: FamilyHistory, user: User) {
    this.assertOwner(familyHistory, user);

    const transaction = await this.sequelize.transaction();

    try {
      await familyHistory.destroy({ transaction }); // soft delete
      await transaction.commit();

      return this.response.success(
        {},
        200,
        "Successfully delete family history",
      );
    } catch (error) {
      console.error("[FamilyHistory.remove]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }
}
