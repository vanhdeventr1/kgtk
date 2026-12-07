import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { Transaction } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { QueryBuilderHelper } from "src/cores/helpers/query-builder.helper";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { ApprovalRequest } from "../approval/entities/approval-request.entity";
import { ApprovalStatus } from "../approval/enums/approval-status.enum";
import { EducationHistory } from "../education-history/entities/education-history.entity";
import { User } from "../user/entities/user.entity";
import { CreatePppkDocumentDto } from "./dto/create-pppk-document.dto";
import { UpdatePppkDocumentDto } from "./dto/update-pppk-document.dto";
import { PppkDocument } from "./entities/pppk-document.entity";

@Injectable()
export class PppkDocumentService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @InjectModel(PppkDocument)
    private readonly pppkDocumentModel: typeof PppkDocument,
    @InjectModel(EducationHistory)
    private readonly educationHistoryModel: typeof EducationHistory,
    @InjectModel(ApprovalRequest)
    private readonly approvalRequestModel: typeof ApprovalRequest,
  ) {}

  private assertOwner(pppkDocument: PppkDocument, user: User) {
    if (String(pppkDocument.user_id) !== String(user.id)) {
      throw new NotFoundException("PPPK document not found");
    }
  }

  private async safeRollback(transaction: Transaction) {
    if (!(transaction as any).finished) {
      await transaction.rollback();
    }
  }

  async create(dto: CreatePppkDocumentDto, user: User) {
    const transaction = await this.sequelize.transaction();

    try {
      const pppkDocument = await this.pppkDocumentModel.create(
        { ...dto, user_id: user.id },
        { transaction },
      );
      await transaction.commit();

      return this.response.success(
        pppkDocument,
        201,
        "Successfully create PPPK document",
      );
    } catch (error) {
      console.error("[PppkDocument.create]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const queryBuilder = new QueryBuilderHelper(
        this.pppkDocumentModel,
        query,
      ).where({ user_id: user.id });
      const { count, data } = await queryBuilder.getResult();
      const approvedEducationRequests = await this.approvalRequestModel.findAll({
        where: {
          entity_type: "EDUCATION_HISTORY",
          submitted_by: user.id,
          status: ApprovalStatus.APPROVED,
        },
        attributes: ["entity_id"],
      });
      const approvedEducationIds = approvedEducationRequests.map(
        ({ entity_id }) => entity_id,
      );
      const educationHistories = approvedEducationIds.length
        ? await this.educationHistoryModel.findAll({
            where: {
              user_id: user.id,
              id: approvedEducationIds,
            },
            order: [["created_at", "DESC"]],
          })
        : [];

      return this.response.success(
        {
          count,
          pppk_documents: data,
          education_histories: educationHistories.map((educationHistory) =>
            educationHistory.get({ plain: true }),
          ),
        },
        200,
        "Successfully get PPPK documents",
      );
    } catch (error) {
      console.error("[PppkDocument.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findOne(pppkDocument: PppkDocument, user: User) {
    this.assertOwner(pppkDocument, user);

    return this.response.success(
      pppkDocument,
      200,
      "Successfully get PPPK document",
    );
  }

  async update(
    pppkDocument: PppkDocument,
    dto: UpdatePppkDocumentDto,
    user: User,
  ) {
    this.assertOwner(pppkDocument, user);
    const transaction = await this.sequelize.transaction();

    try {
      await pppkDocument.update(dto, { transaction });
      await transaction.commit();

      return this.response.success(
        pppkDocument,
        200,
        "Successfully update PPPK document",
      );
    } catch (error) {
      console.error("[PppkDocument.update]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async remove(pppkDocument: PppkDocument, user: User) {
    this.assertOwner(pppkDocument, user);
    const transaction = await this.sequelize.transaction();

    try {
      await pppkDocument.destroy({ transaction });
      await transaction.commit();

      return this.response.success(
        {},
        200,
        "Successfully delete PPPK document",
      );
    } catch (error) {
      console.error("[PppkDocument.remove]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }
}
