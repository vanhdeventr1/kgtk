import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { Op, Transaction } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { QueryBuilderHelper } from "src/cores/helpers/query-builder.helper";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { S3Helper } from "src/cores/helpers/s3.helper";
import { User } from "../user/entities/user.entity";
import UserRoleEnum from "../user/enums/user-role.enum";
import { CreateFamilyHistoryDto } from "./dto/create-family-history.dto";
import { UpdateFamilyHistoryDto } from "./dto/update-family-history.dto";
import { FamilyHistory } from "./entities/family-history.entity";
import RelationshipStatus from "./enums/relationship-status.enum";

@Injectable()
export class FamilyHistoryService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @InjectModel(FamilyHistory)
    private readonly familyHistoryModel: typeof FamilyHistory,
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

  private async nikAlreadyUsed(nik: string, excludeId?: number) {
    const where: any = { nik };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    return this.familyHistoryModel.findOne({ where, paranoid: false });
  }

  private isUniqueConstraintError(error: any) {
    return error?.name === "SequelizeUniqueConstraintError";
  }

  async uploadFamilyDocument(file: Express.Multer.File) {
    if (!file) {
      return this.response.fail("Dokumen akta nikah wajib diunggah", 400);
    }

    const allowedTypes = new Set(["application/pdf", "image/jpeg"]);
    if (!allowedTypes.has(file.mimetype)) {
      return this.response.fail("Format dokumen harus PDF atau JPG", 400);
    }
    if (file.size > 10 * 1024 * 1024) {
      return this.response.fail("Ukuran dokumen maksimal 10 MB", 400);
    }

    try {
      const s3Helper = new S3Helper();
      const uploadResult = await s3Helper.uploadFile(
        file,
        "family-history",
        "public-read",
      );
      const fileUrl = new URL(uploadResult.Location);
      return this.response.success(
        { url: fileUrl.href, file_path: fileUrl.pathname.substring(1) },
        200,
        "Dokumen keluarga berhasil diunggah",
      );
    } catch (error) {
      console.error("[FamilyHistory.uploadFamilyDocument]", error);
      return this.response.fail(error, 400);
    }
  }

  async create(createFamilyHistoryDto: CreateFamilyHistoryDto, user: User) {
    const nik = createFamilyHistoryDto.nik.trim();
    if (await this.nikAlreadyUsed(nik)) {
      return this.response.fail("NIK sudah digunakan oleh anggota keluarga lain", 400);
    }

    const transaction = await this.sequelize.transaction();

    try {
      const familyHistory = await this.familyHistoryModel.create(
        { ...createFamilyHistoryDto, nik, user_id: user.id },
        { transaction },
      );

      await transaction.commit();

      return this.response.success(
        familyHistory,
        201,
        "Data keluarga berhasil ditambahkan",
      );
    } catch (error) {
      console.error("[FamilyHistory.create]", error);
      await this.safeRollback(transaction);
      if (this.isUniqueConstraintError(error)) {
        return this.response.fail("NIK sudah digunakan oleh anggota keluarga lain", 400);
      }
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
    const data = { ...updateFamilyHistoryDto };
    if (data.nik !== undefined) {
      data.nik = data.nik.trim();
      if (await this.nikAlreadyUsed(data.nik, familyHistory.id)) {
        return this.response.fail("NIK sudah digunakan oleh anggota keluarga lain", 400);
      }
    }
    const relationshipStatus = Number(
      data.relationship_status ?? familyHistory.relationship_status,
    );
    if (relationshipStatus === RelationshipStatus.SPOUSE) {
      const documentUrl = data.url !== undefined ? data.url : familyHistory.url;
      const documentPath = data.file_path !== undefined ? data.file_path : familyHistory.file_path;
      if (!documentUrl || !documentPath) {
        return this.response.fail("Dokumen akta nikah wajib diunggah untuk hubungan pasangan", 400);
      }
    } else if (data.relationship_status !== undefined) {
      data.url = null;
      data.file_path = null;
    }
    try {
      await familyHistory.update(data);

      return this.response.success(
        familyHistory,
        200,
        "Data keluarga berhasil diperbarui",
      );
    } catch (error) {
      console.error("[FamilyHistory.update]", error);
      if (this.isUniqueConstraintError(error)) {
        return this.response.fail("NIK sudah digunakan oleh anggota keluarga lain", 400);
      }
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
