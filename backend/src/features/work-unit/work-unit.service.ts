import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Inject,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { Op } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { QueryBuilderHelper } from "src/cores/helpers/query-builder.helper";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import UserRoleEnum from "src/features/user/enums/user-role.enum";
import { User } from "../user/entities/user.entity";
import { CreateWorkUnitDto } from "./dto/create-work-unit.dto";
import { UpdateWorkUnitDto } from "./dto/update-work-unit.dto";
import { WorkUnit } from "./entities/work-unit.entity";

@Injectable()
export class WorkUnitService {
  constructor(
    @InjectModel(WorkUnit)
    private readonly workUnitModel: typeof WorkUnit,
    @Inject(ResponseHelper) private readonly response: ResponseHelper,
    @Inject(Sequelize) private readonly sequelize: Sequelize,
  ) {}

  private assertAdmin(user: User) {
    if (!user || user.role !== UserRoleEnum.ADMIN) {
      throw new ForbiddenException(
        "You are not allowed to perform this action",
      );
    }
  }

  async create(createWorkUnitDto: CreateWorkUnitDto, user: User) {
    this.assertAdmin(user);

    const existing = await this.workUnitModel.findOne({
      where: { unit_code: createWorkUnitDto.unit_code },
    });

    if (existing) {
      throw new BadRequestException("Work unit code already exists");
    }

    const transaction = await this.sequelize.transaction();

    try {
      const workUnit = await this.workUnitModel.create(
        { ...createWorkUnitDto },
        { transaction },
      );

      await transaction.commit();

      return this.response.success(
        workUnit,
        201,
        "Successfully create work unit",
      );
    } catch (error) {
      await transaction.rollback();
      return this.response.fail(error, 400);
    }
  }

  async findAll(query: any, user: User) {
    try {
      const { count, data } = await new QueryBuilderHelper(
        this.workUnitModel,
        query,
      ).getResult();

      return this.response.success(
        { count, work_units: data },
        200,
        "Successfully get work units",
      );
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  async findOne(workUnit: WorkUnit, user: User) {
    this.assertAdmin(user);

    try {
      return this.response.success(workUnit, 200, "Successfully get work unit");
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  async update(
    workUnit: WorkUnit,
    updateWorkUnitDto: UpdateWorkUnitDto,
    user: User,
  ) {
    this.assertAdmin(user);

    if (updateWorkUnitDto.unit_code) {
      const existing = await this.workUnitModel.findOne({
        where: {
          unit_code: updateWorkUnitDto.unit_code,
          id: { [Op.ne]: workUnit.id },
        },
      });

      if (existing) {
        throw new BadRequestException("Work unit code already exists");
      }
    }

    try {
      await workUnit.update(updateWorkUnitDto);

      return this.response.success(
        workUnit,
        200,
        "Successfully update work unit",
      );
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }

  async remove(workUnit: WorkUnit, user: User) {
    this.assertAdmin(user);

    try {
      await workUnit.destroy();

      return this.response.success({}, 200, "Successfully delete work unit");
    } catch (error) {
      const databaseError = error as any;
      if (
        databaseError?.name === "SequelizeForeignKeyConstraintError" ||
        databaseError?.parent?.errno === 1451 ||
        databaseError?.original?.errno === 1451
      ) {
        return this.response.fail(
          "Jabatan kerja ini masih digunakan oleh data pegawai atau penilaian kinerja, sehingga tidak dapat dihapus. Nonaktifkan jabatan kerja jika sudah tidak digunakan.",
          400,
        );
      }

      return this.response.fail(error, 400);
    }
  }
}
