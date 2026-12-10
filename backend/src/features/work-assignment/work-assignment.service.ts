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
import { CreateWorkAssignmentDto } from "./dto/create-work-assignment.dto";
import { UpdateWorkAssignmentDto } from "./dto/update-work-assignment.dto";
import { WorkAssignment } from "./entities/work-assignment.entity";

@Injectable()
export class WorkAssignmentService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @Inject(ApprovalService) private readonly approvalService: ApprovalService,
    @InjectModel(WorkAssignment)
    private readonly workAssignmentModel: typeof WorkAssignment,
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  // 404 (not 403) so we don't reveal which ids exist
  private assertOwner(workAssignment: WorkAssignment, user: User) {
    if (String(workAssignment.user_id) !== String(user.id)) {
      throw new NotFoundException("Work assignment not found");
    }
  }

  private async safeRollback(transaction: Transaction) {
    if (!(transaction as any).finished) {
      await transaction.rollback();
    }
  }

  private async notifyAdmins(
    workAssignment: WorkAssignment,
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
            type: "WORK_ASSIGNMENT",
            data: { id: workAssignment.id },
            notified_user_id: admin.id,
            message: `${user.name || "Seorang karyawan"} telah ${action} penugasan kerja ${workAssignment.work_assignment_name}.`,
            title,
          }),
        ),
      );
    } catch (error) {
      console.error(
        "[WorkAssignment.notifyAdmins] Failed to notify admins",
        error,
      );
    }
  }

  async uploadWorkAssignmentDocumentBeforeCreate(file: Express.Multer.File) {
    if (!file) {
      return this.response.fail("Work assignment document is required", 400);
    }

    try {
      const s3Helper = new S3Helper();
      const uploadResult = await s3Helper.uploadFile(
        file,
        "work-assignment",
        "public-read",
      );
      const fileUrl = new URL(uploadResult.Location);

      return this.response.success(
        { url: fileUrl.href, file_path: fileUrl.pathname.substring(1) },
        200,
        "Successfully upload work assignment document",
      );
    } catch (error) {
      console.error(
        "[WorkAssignment.uploadWorkAssignmentDocumentBeforeCreate]",
        error,
      );
      return this.response.fail(error, 400);
    }
  }

  async uploadWorkAssignmentDocument(
    workAssignment: WorkAssignment,
    user: User,
    file: Express.Multer.File,
  ) {
    this.assertOwner(workAssignment, user);
    await this.approvalService.assertNotPending("WORK_ASSIGNMENT", workAssignment.id);

    if (!file) {
      return this.response.fail("Work assignment document is required", 400);
    }

    const s3Helper = new S3Helper();
    let uploadedFilePath: string | undefined;
    const previousFilePath = workAssignment.file_path;

    try {
      const uploadResult = await s3Helper.uploadFile(
        file,
        "work-assignment",
        "public-read",
      );
      const fileUrl = new URL(uploadResult.Location);
      uploadedFilePath = fileUrl.pathname.substring(1);

      const transaction = await this.sequelize.transaction();
      try {
        await workAssignment.update(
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
            "[WorkAssignment.upload] Failed to delete previous document",
            error,
          );
        }
      }

      await this.notifyAdmins(
        workAssignment,
        user,
        "Work Assignment Document Updated",
        "memperbarui dokumen penugasan kerja",
      );

      return this.response.success(
        { url: fileUrl.href, file_path: uploadedFilePath },
        200,
        "Successfully upload work assignment document",
      );
    } catch (error) {
      if (uploadedFilePath) {
        try {
          await s3Helper.deleteFile(uploadedFilePath);
        } catch (cleanupError) {
          console.error(
            "[WorkAssignment.upload] Failed to clean up uploaded document",
            cleanupError,
          );
        }
      }
      console.error("[WorkAssignment.uploadWorkAssignmentDocument]", error);
      return this.response.fail(error, 400);
    }
  }

  async create(createWorkAssignmentDto: CreateWorkAssignmentDto, user: User) {
    const transaction = await this.sequelize.transaction();

    try {
      const workAssignment = await this.workAssignmentModel.create(
        { ...createWorkAssignmentDto, user_id: user.id },
        { transaction },
      );

      const approvalRequest = await this.approvalService.submit(
        "WORK_ASSIGNMENT",
        workAssignment.id,
        user,
        workAssignment.get({ plain: true }) as Record<string, unknown>,
        transaction,
      );

      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "work assignment");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(
          workAssignment,
          approvalRequest,
        ),
        201,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[WorkAssignment.create]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const queryBuilder = new QueryBuilderHelper(
        this.workAssignmentModel,
        query,
      );

      if (user.role !== UserRoleEnum.ADMIN) {
        queryBuilder.where({ user_id: user.id });
      }

      const { count, data } = await queryBuilder.getResult();

      return this.response.success(
        { count, work_assignments: data },
        200,
        "Successfully get work assignments",
      );
    } catch (error) {
      console.error("[WorkAssignment.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findOne(workAssignment: WorkAssignment, user: User) {
    if (user.role !== UserRoleEnum.ADMIN) {
      this.assertOwner(workAssignment, user);
    }

    return this.response.success(
      workAssignment,
      200,
      "Successfully get work assignment",
    );
  }

  async update(
    workAssignment: WorkAssignment,
    updateWorkAssignmentDto: UpdateWorkAssignmentDto,
    user: User,
  ) {
    this.assertOwner(workAssignment, user);
    await this.approvalService.assertNotPending("WORK_ASSIGNMENT", workAssignment.id);

    const transaction = await this.sequelize.transaction();

    try {
      const snapshot = {
        ...workAssignment.get({ plain: true }),
        ...updateWorkAssignmentDto,
      } as Record<string, unknown>;
      const approvalRequest = await this.approvalService.submitUpdate(
        "WORK_ASSIGNMENT", workAssignment.id, user,
        workAssignment.get({ plain: true }) as Record<string, unknown>, snapshot, transaction,
      );
      await transaction.commit();
      await this.approvalService.notifyAdmins(approvalRequest, "work assignment");

      return this.response.success(
        this.approvalService.getSubmissionResponseData(snapshot, approvalRequest),
        202,
        this.approvalService.getSubmissionResponseMessage(approvalRequest),
      );
    } catch (error) {
      console.error("[WorkAssignment.update]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }

  async remove(workAssignment: WorkAssignment, user: User) {
    this.assertOwner(workAssignment, user);
    await this.approvalService.assertNotPending("WORK_ASSIGNMENT", workAssignment.id);

    const transaction = await this.sequelize.transaction();

    try {
      await workAssignment.destroy({ transaction }); // soft delete
      await transaction.commit();

      return this.response.success(
        {},
        200,
        "Successfully delete work assignment",
      );
    } catch (error) {
      console.error("[WorkAssignment.remove]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }
}
