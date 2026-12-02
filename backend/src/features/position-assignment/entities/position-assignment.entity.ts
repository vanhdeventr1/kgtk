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

import PositionAssignmentType, {
  getPositionAssignmentTypeEnumLabel,
} from "../enums/position-assignment-type.enum";
import PositionType, {
  getPositionTypeEnumLabel,
} from "../enums/position-department.enum";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  deletedAt: "deleted_at",
  paranoid: true,
  tableName: "position_assignments",
  modelName: "position_assignments",
})
export class PositionAssignment extends Model {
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
  position_name: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  position_type: PositionType;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getPositionTypeEnumLabel(this.getDataValue("position_type"));
    },
  })
  position_type_label: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  position_assignment_type: PositionAssignmentType;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getPositionAssignmentTypeEnumLabel(
        this.getDataValue("position_assignment_type"),
      );
    },
  })
  position_assignment_type_label: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  institution_name: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  number_sk: string;

  @Column({
    type: DataType.DATEONLY,
    allowNull: false,
  })
  position_date: Date;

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
