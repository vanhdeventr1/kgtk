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

import CertificateType, {
  getCertificateTypeEnumLabel,
} from "../enums/certificate-type.enum";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  deletedAt: "deleted_at",
  paranoid: true,
  tableName: "certificate_histories",
  modelName: "certificate_histories",
})
export class CertificateHistory extends Model {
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
  certificate_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  certificate_number: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  certificate_type: CertificateType;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getCertificateTypeEnumLabel(this.getDataValue("certificate_type"));
    },
  })
  certificate_type_label: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  organizer: string;

  @Column({
    type: DataType.DATEONLY,
    allowNull: true,
  })
  issued_date: Date;

  @Column({
    type: DataType.DATEONLY,
    allowNull: true,
  })
  expired_date: Date;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  issued_place: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
  })
  score: number;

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

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  note: string;

  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  created_by: number;

  @BelongsTo(() => User, "user_id")
  user: TypeWrapper<User>;
}
