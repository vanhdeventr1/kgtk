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

import AchievementGroup, {
  getAchievementGroupEnumLabel,
} from "../enums/achievement-group.enum";
import AchievementLevel, {
  getAchievementLevelEnumLabel,
} from "../enums/achievement-level.enum";
import AchievementType, {
  getAchievementTypeEnumLabel,
} from "../enums/achievement-type.enum";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  deletedAt: "deleted_at",
  paranoid: true,
  tableName: "achievement_histories",
  modelName: "achievement_histories",
})
export class AchievementHistory extends Model {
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
  award_name: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  achievement_level: AchievementLevel;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getAchievementLevelEnumLabel(
        this.getDataValue("achievement_level"),
      );
    },
  })
  achievement_level_label: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  achievement_group: AchievementGroup;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getAchievementGroupEnumLabel(
        this.getDataValue("achievement_group"),
      );
    },
  })
  achievement_group_label: string;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
  })
  achievement_type: AchievementType;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getAchievementTypeEnumLabel(this.getDataValue("achievement_type"));
    },
  })
  achievement_type_label: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  provider_institution: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  number_sk: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  year_acquired: number;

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
