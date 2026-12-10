import { ForbiddenException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { Transaction } from "sequelize";
import { Op } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { QueryBuilderHelper } from "src/cores/helpers/query-builder.helper";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { S3Helper } from "src/cores/helpers/s3.helper";
import { ApprovalRequest } from "../approval/entities/approval-request.entity";
import { ApprovalStatus } from "../approval/enums/approval-status.enum";
import { AchievementHistory } from "../achievement-history/entities/achievement-history.entity";
import { CertificateHistory } from "../certificate-history/entities/certificate-history.entity";
import { EducationHistory } from "../education-history/entities/education-history.entity";
import { PerformanceHistory } from "../performance-history/entities/performance-history.entity";
import { User } from "../user/entities/user.entity";
import UserRoleEnum from "../user/enums/user-role.enum";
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
    @InjectModel(CertificateHistory)
    private readonly certificateHistoryModel: typeof CertificateHistory,
    @InjectModel(AchievementHistory)
    private readonly achievementHistoryModel: typeof AchievementHistory,
    @InjectModel(PerformanceHistory)
    private readonly performanceHistoryModel: typeof PerformanceHistory,
    @InjectModel(User)
    private readonly userModel: typeof User,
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

  async uploadDocument(file: Express.Multer.File) {
    if (!file) {
      return this.response.fail("PPPK document file is required", 400);
    }
    if (!["application/pdf", "image/jpeg", "image/png"].includes(file.mimetype)) {
      return this.response.fail("PPPK document must be a PDF, JPG, or PNG file", 400);
    }
    if (file.size > 10 * 1024 * 1024) {
      return this.response.fail("PPPK document must not exceed 10 MB", 400);
    }

    try {
      const s3Helper = new S3Helper();
      const uploadResult = await s3Helper.uploadFile(file, "pppk-documents", "public-read");
      const fileUrl = new URL(uploadResult.Location);
      return this.response.success(
        { url: fileUrl.href, file_path: fileUrl.pathname.substring(1) },
        200,
        "Successfully upload PPPK document",
      );
    } catch (error) {
      console.error("[PppkDocument.uploadDocument]", error);
      return this.response.fail(error, 400);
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
      const approvedIdsFor = async (entityType: string) => {
        const requests = await this.approvalRequestModel.findAll({
          where: {
            entity_type: entityType,
            submitted_by: user.id,
            status: ApprovalStatus.APPROVED,
          },
          attributes: ["entity_id"],
        });
        return requests.map(({ entity_id }) => entity_id);
      };
      const [educationIds, certificateIds, achievementIds] = await Promise.all([
        approvedIdsFor("EDUCATION_HISTORY"),
        approvedIdsFor("CERTIFICATE_HISTORY"),
        approvedIdsFor("ACHIEVEMENT_HISTORY"),
      ]);
      const [educationHistories, certificateHistories, achievementHistories, performanceHistories] = await Promise.all([
        educationIds.length ? this.educationHistoryModel.findAll({ where: { user_id: user.id, id: { [Op.in]: educationIds } }, order: [["created_at", "DESC"]] }) : [],
        certificateIds.length ? this.certificateHistoryModel.findAll({ where: { user_id: user.id, id: { [Op.in]: certificateIds } }, order: [["created_at", "DESC"]] }) : [],
        achievementIds.length ? this.achievementHistoryModel.findAll({ where: { user_id: user.id, id: { [Op.in]: achievementIds } }, order: [["created_at", "DESC"]] }) : [],
        this.performanceHistoryModel.findAll({ where: { user_id: user.id }, order: [["evaluation_year", "DESC"], ["created_at", "DESC"]] }),
      ]);

      return this.response.success(
        {
          count,
          pppk_documents: data,
          education_histories: educationHistories.map((educationHistory) =>
            educationHistory.get({ plain: true }),
          ),
          certificate_histories: certificateHistories.map((certificateHistory) => certificateHistory.get({ plain: true })),
          achievement_histories: achievementHistories.map((achievementHistory) => achievementHistory.get({ plain: true })),
          performance_histories: performanceHistories.map((performanceHistory) => performanceHistory.get({ plain: true })),
        },
        200,
        "Successfully get PPPK documents",
      );
    } catch (error) {
      console.error("[PppkDocument.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findAllForAdmin(user: User) {
    if (user.role !== UserRoleEnum.ADMIN) {
      throw new ForbiddenException("Only admins can view all PPPK archives");
    }

    try {
      const users = await this.userModel.findAll({
        where: { role: UserRoleEnum.USER },
        attributes: ["id", "name", "username", "email", "is_active"],
        order: [["name", "ASC"]],
      });
      const userIds = users.map(({ id }) => id);
      if (!userIds.length) {
        return this.response.success({ count: 0, employees: [] }, 200, "Successfully get PPPK archives");
      }

      const approvedIdsFor = async (entityType: string) => {
        const requests = await this.approvalRequestModel.findAll({
          where: {
            entity_type: entityType,
            submitted_by: { [Op.in]: userIds },
            status: ApprovalStatus.APPROVED,
          },
          attributes: ["entity_id", "submitted_by"],
        });
        return requests;
      };
      const [pppkDocuments, educationApprovals, certificateApprovals, achievementApprovals, performanceHistories] = await Promise.all([
        this.pppkDocumentModel.findAll({ where: { user_id: { [Op.in]: userIds } }, order: [["created_at", "DESC"]] }),
        approvedIdsFor("EDUCATION_HISTORY"),
        approvedIdsFor("CERTIFICATE_HISTORY"),
        approvedIdsFor("ACHIEVEMENT_HISTORY"),
        this.performanceHistoryModel.findAll({ where: { user_id: { [Op.in]: userIds } }, order: [["evaluation_year", "DESC"]] }),
      ]);
      const findApproved = async (model: any, approvals: Array<{ entity_id: number; submitted_by: number }>) => {
        if (!approvals.length) return [];
        return model.findAll({
          where: {
            user_id: { [Op.in]: userIds },
            id: { [Op.in]: approvals.map(({ entity_id }) => entity_id) },
          },
          order: [["created_at", "DESC"]],
        });
      };
      const [educationHistories, certificateHistories, achievementHistories] = await Promise.all([
        findApproved(this.educationHistoryModel, educationApprovals),
        findApproved(this.certificateHistoryModel, certificateApprovals),
        findApproved(this.achievementHistoryModel, achievementApprovals),
      ]);
      const groupByUser = (records: any[]) => {
        const result = new Map<string, any[]>();
        for (const record of records) {
          const plain = record.get({ plain: true });
          const key = String(plain.user_id);
          result.set(key, [...(result.get(key) || []), plain]);
        }
        return result;
      };
      const documentsByUser = groupByUser(pppkDocuments);
      const educationByUser = groupByUser(educationHistories);
      const certificatesByUser = groupByUser(certificateHistories);
      const achievementsByUser = groupByUser(achievementHistories);
      const performanceByUser = groupByUser(performanceHistories);
      const employees = users.map((employee) => {
        const plain = employee.get({ plain: true });
        const key = String(plain.id);
        return {
          user: plain,
          pppk_documents: documentsByUser.get(key) || [],
          education_histories: educationByUser.get(key) || [],
          certificate_histories: certificatesByUser.get(key) || [],
          achievement_histories: achievementsByUser.get(key) || [],
          performance_histories: performanceByUser.get(key) || [],
        };
      });

      return this.response.success({ count: employees.length, employees }, 200, "Successfully get PPPK archives");
    } catch (error) {
      console.error("[PppkDocument.findAllForAdmin]", error);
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
