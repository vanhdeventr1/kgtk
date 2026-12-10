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

import RelationshipStatus, {
  getRelationshipStatusEnumLabel,
} from "../enums/relationship-status.enum";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  deletedAt: "deleted_at",
  paranoid: true,
  tableName: "family_histories",
  modelName: "family_histories",
})
export class FamilyHistory extends Model {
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
  full_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    unique: "uq_family_histories_nik",
  })
  nik: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  url: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  file_path: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  gender: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  birth_place: string;

  @Column({
    type: DataType.DATEONLY,
    allowNull: true,
  })
  birth_date: Date;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  relationship_status: RelationshipStatus;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getRelationshipStatusEnumLabel(
        this.getDataValue("relationship_status"),
      );
    },
  })
  relationship_status_label: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  occupation: string;

  @BelongsTo(() => User, "user_id")
  user: TypeWrapper<User>;
}
