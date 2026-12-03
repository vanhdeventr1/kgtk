import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import type { TypeWrapper } from "src/cores/helpers/type-wrapper";
import { User } from "src/features/user/entities/user.entity";
import { WorkUnit } from "src/features/work-unit/entities/work-unit.entity";

import EmploymentStatus, {
  getEmploymentStatusEnumLabel,
} from "../enums/employment-status.enum";
import EmploymentTypeEnum, {
  getEmploymentTypeEnumLabel,
} from "../enums/employment-type.enum";
import GenderTypeEnum, {
  getGenderTypeEnumLabel,
} from "../enums/gender-type.enum";
import RankType, { getRankTypeEnumLabel } from "../enums/rank-type.enum";
import MartialStatusEnum, {
  getMartialStatusEnumLabel,
} from "../enums/martial-status.enum";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  deletedAt: "deleted_at",
  paranoid: true,
  tableName: "employee_histories",
  modelName: "employee_histories",
})
export class EmployeeHistory extends Model {
  @Column({
    type: DataType.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  user_id: number;

  @ForeignKey(() => WorkUnit)
  @Column({
    type: DataType.BIGINT,
    allowNull: true,
  })
  work_unit_id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  nik: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  nip: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  gender: GenderTypeEnum;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getGenderTypeEnumLabel(this.getDataValue("gender"));
    },
  })
  gender_label: string;

  @Column({
    type: DataType.DATEONLY,
    allowNull: true,
  })
  birth_date: Date;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  birth_place: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  religion: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: true,
  })
  marital_status: MartialStatusEnum;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getMartialStatusEnumLabel(this.getDataValue("marital_status"));
    },
  })
  marital_status_label: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  rank_type: RankType;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getRankTypeEnumLabel(this.getDataValue("rank_type"));
    },
  })
  rank_type_label: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  city: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  province: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  subdistrict: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  address: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  postal_code: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  employment_type: EmploymentTypeEnum;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getEmploymentTypeEnumLabel(this.getDataValue("employment_type"));
    },
  })
  employment_type_label: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  employment_status: EmploymentStatus;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getEmploymentStatusEnumLabel(
        this.getDataValue("employment_status"),
      );
    },
  })
  employment_status_label: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  created_at: Date;

  @BelongsTo(() => User, "user_id")
  user: TypeWrapper<User>;

  @BelongsTo(() => WorkUnit, "work_unit_id")
  work_unit: TypeWrapper<WorkUnit>;
}
