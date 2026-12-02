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

import EducationLevel, {
  getEducationLevelEnumLabel,
} from "../enums/education-level.enum";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  deletedAt: "deleted_at",
  paranoid: true,
  tableName: "education_histories",
  modelName: "education_histories",
})
export class EducationHistory extends Model {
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

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  education_level: EducationLevel;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getEducationLevelEnumLabel(this.getDataValue("education_level"));
    },
  })
  education_level_label: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  institution_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  major: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  front_title: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  back_title: string;

  @Column({
    type: DataType.DATEONLY,
    allowNull: true,
  })
  graduation_year: Date;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  url: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  file_path: string;

  @BelongsTo(() => User, "user_id")
  user: TypeWrapper<User>;
}
