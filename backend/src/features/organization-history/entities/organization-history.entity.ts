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

import OrganizationType, {
  getOrganizationTypeEnumLabel,
} from "../enums/organization-type.enum";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  deletedAt: "deleted_at",
  paranoid: true,
  tableName: "organization_histories",
  modelName: "organization_histories",
})
export class OrganizationHistory extends Model {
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
    allowNull: true,
  })
  organization_no: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  organization_name: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  organization_type: OrganizationType;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getOrganizationTypeEnumLabel(
        this.getDataValue("organization_type"),
      );
    },
  })
  organization_type_label: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  organization_position: string;

  @Column({
    type: DataType.DATEONLY,
    allowNull: false,
  })
  start_date: Date;

  @Column({
    type: DataType.DATEONLY,
    allowNull: false,
  })
  end_date: Date;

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

  @BelongsTo(() => User, "user_id")
  user: TypeWrapper<User>;
}
