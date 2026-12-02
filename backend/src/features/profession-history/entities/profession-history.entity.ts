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

import ProfessionClassification, {
  getProfessionClassificationEnumLabel,
} from "../enums/profession-classification.enum";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  deletedAt: "deleted_at",
  paranoid: true,
  tableName: "professions_histories",
  modelName: "professions_histories",
})
export class ProfessionHistory extends Model {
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
    type: DataType.STRING,
    allowNull: false,
  })
  profession_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  certificate_number: string;

  @Column({
    type: DataType.DATEONLY,
    allowNull: false,
  })
  certificate_date: Date;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  institution: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  profession_classification: ProfessionClassification;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getProfessionClassificationEnumLabel(
        this.getDataValue("profession_classification"),
      );
    },
  })
  profession_classification_label: string;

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
