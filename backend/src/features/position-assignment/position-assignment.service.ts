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
import { CreatePositionAssignmentDto } from "./dto/create-position-assignment.dto";
import { UpdatePositionAssignmentDto } from "./dto/update-position-assignment.dto";
import { PositionAssignment } from "./entities/position-assignment.entity";

@Injectable()
export class PositionAssignmentService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @Inject(ApprovalService) private readonly approvalService: ApprovalService,
    @InjectModel(PositionAssignment)
    private readonly positionAssignmentModel: typeof PositionAssignment,
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  // 404 (not 403) so we don't reveal which ids exist
  private assertOwner(positionAssignment: PositionAssignment, user: User) {
    if (String(positionAssignment.user_id) !== String(user.id)) {
      throw new NotFoundException("Position assignment not found");
    }
  }

  private async safeRollback(transaction: Transaction) {
    if (!(transaction as any).finished) {
      await transaction.rollback();
    }
  }

  private async notifyAdmins(
    positionAssignment: PositionAssignment,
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
            type: "POSITION_ASSIGNMENT",
            data: { id: positionAssignment.id },
            notified_user_id: admin.id,
            message: `${user.name || "Seorang karyawan"} telah ${action} penugasan posisi ${positionAssignment.position_name}.`,
            title,
          }),
        ),
      );
    } catch (error) {
      console.error(
        "[PositionAssignment.notifyAdmins] Failed to notify admins",
        error,
      );
    }
  }

  async uploadPositionAssignmentDocumentBeforeCreate(file: Express.Multer.File) {
    if (!file) {
      return this.response.fail(
        "Position assignment document is required",
        400,
      );
    }

    try {
      const s3Helper = new S3Helper();
      const uploadResult = await s3Helper.uploadFile(
        file,
        "position-assignment",
        "public-read",
      );
      const fileUrl = new URL(uploadResult.Location);

      return this.response.success(
        { url: fileUrl.href, file_path: fileUrl.pathname.substring(1) },
        200,
        "Successfully upload position assignment document",
      );
    } catch (error) {
      console.error(
        "[PositionAssignment.uploadPositionAssignmentDocumentBeforeCreate]",
        error,
      );
      return this.response.fail(error, 400);
    }
  }

  async uploadPositionAssignmentDocument(
    positionAssignment: PositionAssignment,
    user: User,
    file: Express.Multer.File,
  ) {
    this.assertOwner(positionAssignment, user);
    await this.approvalService.assertNotPending("POSITION_ASSIGNMENT", positionAssignment.id);

    if (!file) {
      return this.response.fail(
        "Position assignment document is required",
        400,
      );
    }

    const s3Helper = new S3Helper();
    let uploadedFilePath: string | undefined;
    const previousFilePath = positionAssignment.file_path;

    try {
      const uploadResult = await s3Helper.uploadFile(
        file,
        "position-assignment",
        "public-read",
      );
      const fileUrl = new URL(uploadResult.Location);
      uploadedFilePath = fileUrl.pathname.substring(1);

      const transaction = await this.sequelize.transaction();
      try {
        await positionAssignment.update(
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
            "[PositionAssignment.upload] Failed to delete previous document",
            error,
          );
        }
      }

      await this.notifyAdmins(
        positionAssignment,
        user,
        "Position Assignment Document Updated",
        "memperbarui dokumen penugasan posisi",
      );

      return this.response.success(
        {
          url: fileUrl.href,
          file_path: uploadedFilePath,
        },
        200,
        "Successfully upload position assignment document",
      );
    } catch (error) {
      if (uploadedFilePath) {
        try {
          await s3Helper.deleteFile(uploadedFilePath);
        } catch (cleanupError) {
          console.error(
            "[PositionAssignment.upload] Failed to clean up uploaded document",
            cleanupError,
          );
        }
      }
      console.error(
        "[PositionAssignment.uploadPositionAssignmentDocument]",
        error,
      );
      return this.response.fail(error, 400);
    }
  }

  async create(
    createPositionAssignmentDto: CreatePositionAssignmentDto,
    user: User,
  ) {
    const transaction = await this.sequelize.transaction();

    try {
      const positionAssignment = await this.positionAssignmentModel.create(
        { ...createPositionAssignmentDto, user_id: user.id },
        { transaction },
      );

      const approvalRequest = await this.approvalService.submit(
        "POSITION_ASSIGNMENT",
        positionAssignment.id,
        user,
        positionAssignment.get({ plain: true }) as Record<string, unknown>,
        transaction,
      );

      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "position assignment");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(
          positionAssignment,
          approvalRequest,
        ),
        201,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[PositionAssignment.create]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const queryBuilder = new QueryBuilderHelper(
        this.positionAssignmentModel,
        query,
      );

      if (user.role !== UserRoleEnum.ADMIN) {
        queryBuilder.where({ user_id: user.id });
      }

      const { count, data } = await queryBuilder.getResult();

      return this.response.success(
        { count, position_assignments: data },
        200,
        "Successfully get position assignments",
      );
    } catch (error) {
      console.error("[PositionAssignment.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findOne(positionAssignment: PositionAssignment, user: User) {
    if (user.role !== UserRoleEnum.ADMIN) {
      this.assertOwner(positionAssignment, user);
    }

    return this.response.success(
      positionAssignment,
      200,
      "Successfully get position assignment",
    );
  }

  async update(
    positionAssignment: PositionAssignment,
    updatePositionAssignmentDto: UpdatePositionAssignmentDto,
    user: User,
  ) {
    this.assertOwner(positionAssignment, user);
    await this.approvalService.assertNotPending("POSITION_ASSIGNMENT", positionAssignment.id);

    const transaction = await this.sequelize.transaction();

    try {
      const snapshot = {
        ...positionAssignment.get({ plain: true }),
        ...updatePositionAssignmentDto,
      } as Record<string, unknown>;
      const approvalRequest = await this.approvalService.submitUpdate(
        "POSITION_ASSIGNMENT", positionAssignment.id, user,
        positionAssignment.get({ plain: true }) as Record<string, unknown>, snapshot, transaction,
      );
      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "position assignment");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(snapshot, approvalRequest),
        202,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[PositionAssignment.update]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async remove(positionAssignment: PositionAssignment, user: User) {
    this.assertOwner(positionAssignment, user);
    await this.approvalService.assertNotPending("POSITION_ASSIGNMENT", positionAssignment.id);

    const transaction = await this.sequelize.transaction();

    try {
      await positionAssignment.destroy({ transaction }); // soft delete
      await transaction.commit();

      return this.response.success(
        {},
        200,
        "Successfully delete position assignment",
      );
    } catch (error) {
      console.error("[PositionAssignment.remove]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }
}
