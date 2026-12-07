import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/sequelize";
import { Op, Transaction } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { QueryBuilderHelper } from "src/cores/helpers/query-builder.helper";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { User } from "../user/entities/user.entity";
import UserRoleEnum from "../user/enums/user-role.enum";
import { CreateEmployeeHistoryDto } from "./dto/create-employee-history.dto";
import { UpdateEmployeeHistoryDto } from "./dto/update-employee-history.dto";
import { EmployeeHistory } from "./entities/employee-history.entity";

@Injectable()
export class EmployeeHistoryService {
  constructor(
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @InjectModel(EmployeeHistory)
    private readonly employeeHistoryModel: typeof EmployeeHistory,
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  private assertOwner(employeeHistory: EmployeeHistory, user: User) {
    if (String(employeeHistory.user_id) !== String(user.id)) {
      throw new NotFoundException("Employee history not found");
    }
  }

  // Only rolls back if the transaction is still open
  private async safeRollback(transaction: Transaction) {
    if (!(transaction as any).finished) {
      await transaction.rollback();
    }
  }

  private isUniqueError(error: any) {
    return error?.name === "SequelizeUniqueConstraintError";
  }

  // NIK and NIP must be unique across ALL records (any user, same user,
  // soft-deleted included). excludeId skips the record being updated.
  private async getIdentityConflict(
    nik?: string,
    nip?: string,
    excludeId?: number,
  ): Promise<string | null> {
    const conditions: any[] = [];
    if (nik) conditions.push({ nik });
    if (nip) conditions.push({ nip });
    if (!conditions.length) return null;

    const where: any = { [Op.or]: conditions };
    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }

    const records = await this.employeeHistoryModel.findAll({
      where,
      attributes: ["nik", "nip"],
      paranoid: false,
    });

    const fields: string[] = [];
    if (nik && records.some((r) => r.nik === nik)) fields.push("NIK");
    if (nip && records.some((r) => r.nip === nip)) fields.push("NIP");

    return fields.length ? `${fields.join(" and ")} already used` : null;
  }

  private async notifyAdmins(
    employeeHistory: EmployeeHistory,
    user: User,
    title: string,
    action: string,
  ) {
    try {
      const admins = await this.userModel.findAll({
        where: {
          role: UserRoleEnum.ADMIN,
        },
        attributes: ["id"],
      });

      await Promise.all(
        admins.map((admin) =>
          this.eventEmitter.emitAsync("notification", ["system"], {
            type: "EMPLOYEE_HISTORY",
            data: { id: employeeHistory.id },
            notified_user_id: admin.id,
            message: `${
              user.name || "Seorang karyawan"
            } telah ${action} riwayat kepegawaian ${employeeHistory.name} (NIP: ${employeeHistory.nip}).`,
            title,
          }),
        ),
      );
    } catch (error) {
      console.error("[EmployeeHistory.notifyAdmins] Failed to notify admins", error);
    }
  }

  async create(createEmployeeHistoryDto: CreateEmployeeHistoryDto, user: User) {
    const nik = createEmployeeHistoryDto.nik?.trim();
    const nip = createEmployeeHistoryDto.nip?.trim();

    // Outside try/catch: fail() throws, so the message reaches the client
    const conflict = await this.getIdentityConflict(nik, nip);

    if (conflict) {
      return this.response.fail(conflict, 400);
    }

    const transaction = await this.sequelize.transaction();

    try {
      const employeeHistory = await this.employeeHistoryModel.create(
        { ...createEmployeeHistoryDto, nik, nip, user_id: user.id },
        { transaction },
      );

      await transaction.commit();

      await this.notifyAdmins(
        employeeHistory,
        user,
        "New Employee History Added",
        "menambahkan",
      );

      return this.response.success(
        employeeHistory,
        201,
        "Successfully create employee history",
      );
    } catch (error) {
      console.error("[EmployeeHistory.create]", error);
      await this.safeRollback(transaction);

      if (this.isUniqueError(error)) {
        return this.response.fail("NIK or NIP already used", 400);
      }
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const queryBuilder = new QueryBuilderHelper(
        this.employeeHistoryModel,
        query,
      );

      if (user.role !== UserRoleEnum.ADMIN) {
        queryBuilder.where({ user_id: user.id });
      }

      const { count, data } = await queryBuilder.getResult();

      return this.response.success(
        { count, employee_histories: data },
        200,
        "Successfully get employee histories",
      );
    } catch (error) {
      console.error("[EmployeeHistory.findAll]", error);
      return this.response.fail(error, 400);
    }
  }

  async findOne(employeeHistory: EmployeeHistory, user: User) {
    if (user.role !== UserRoleEnum.ADMIN) {
      this.assertOwner(employeeHistory, user);
    }

    return this.response.success(
      employeeHistory,
      200,
      "Successfully get employee history",
    );
  }

  async update(
    employeeHistory: EmployeeHistory,
    updateEmployeeHistoryDto: UpdateEmployeeHistoryDto,
    user: User,
  ) {
    this.assertOwner(employeeHistory, user);

    const data = { ...updateEmployeeHistoryDto };
    if (data.nik) data.nik = data.nik.trim();
    if (data.nip) data.nip = data.nip.trim();

    const conflict = await this.getIdentityConflict(
      data.nik,
      data.nip,
      employeeHistory.id,
    );

    if (conflict) {
      return this.response.fail(conflict, 400);
    }

    const transaction = await this.sequelize.transaction();

    try {
      await employeeHistory.update(data, { transaction });
      await transaction.commit();

      await this.notifyAdmins(
        employeeHistory,
        user,
        "Employee History Updated",
        "memperbarui",
      );

      return this.response.success(
        employeeHistory,
        200,
        "Successfully update employee history",
      );
    } catch (error) {
      console.error("[EmployeeHistory.update]", error);
      await this.safeRollback(transaction);

      if (this.isUniqueError(error)) {
        return this.response.fail("NIK or NIP already used", 400);
      }
      return this.response.fail(error, 400);
    }
  }

  async remove(employeeHistory: EmployeeHistory, user: User) {
    this.assertOwner(employeeHistory, user);

    const transaction = await this.sequelize.transaction();

    try {
      await employeeHistory.destroy({ transaction });
      await transaction.commit();

      return this.response.success(
        {},
        200,
        "Successfully delete employee history",
      );
    } catch (error) {
      console.error("[EmployeeHistory.remove]", error);
      await this.safeRollback(transaction);
      return this.response.fail(error, 400);
    }
  }
}
