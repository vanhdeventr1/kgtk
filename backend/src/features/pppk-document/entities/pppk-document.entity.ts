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
import PppkDocumentType, {
  getPppkDocumentTypeEnumLabel,
} from "../enums/pppk-document-type.enum";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  deletedAt: "deleted_at",
  paranoid: true,
  tableName: "pppk_documents",
  modelName: "pppk_documents",
})
export class PppkDocument extends Model {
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
  document_type: PppkDocumentType;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getPppkDocumentTypeEnumLabel(
        this.getDataValue("document_type"),
      );
    },
  })
  document_type_label: string;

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
