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

import RoleInTeamType, {
  getRoleInTeamTypeEnumLabel,
} from "../enums/role-in-team-type.enum";
import TeamScopeType, {
  getTeamScopeTypeEnumLabel,
} from "../enums/team-scope-type.enum";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  deletedAt: "deleted_at",
  paranoid: true,
  tableName: "work_assignments",
  modelName: "work_assignments",
})
export class WorkAssignment extends Model {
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
  work_assignment_name: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  team_scope_type: TeamScopeType;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getTeamScopeTypeEnumLabel(this.getDataValue("team_scope_type"));
    },
  })
  team_scope_type_label: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  role_in_team: RoleInTeamType;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getRoleInTeamTypeEnumLabel(this.getDataValue("role_in_team"));
    },
  })
  role_in_team_label: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  institution: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  sk_number: string;

  @Column({
    type: DataType.DATEONLY,
    allowNull: false,
  })
  sk_date: Date;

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
