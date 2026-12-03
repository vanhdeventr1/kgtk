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
import RankType, {
  getRankTypeEnumLabel,
} from "src/features/employee-history/enums/rank-type.enum";
import FinalPerformanceRating, {
  getFinalPerformanceRatingCode,
  getFinalPerformanceRatingLabel,
} from "../enums/final-performance-rating.enum";
import WorkResultRating, {
  getWorkResultRatingCode,
  getWorkResultRatingLabel,
} from "../enums/work-result-rating.enum";

@Table({
  tableName: "performance_histories",
  modelName: "performance_histories",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
})
export class PerformanceHistory extends Model {
  @Column({ type: DataType.BIGINT, primaryKey: true, autoIncrement: true })
  id: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.BIGINT, allowNull: false })
  user_id: number;

  @ForeignKey(() => WorkUnit)
  @Column({ type: DataType.BIGINT, allowNull: false })
  work_unit_id: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  evaluation_year: number;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  period_start_date: Date;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  period_end_date: Date;

  @Column({ type: DataType.STRING, allowNull: false })
  agency_name: string;

  @Column({ type: DataType.STRING, allowNull: false })
  employee_name: string;

  @Column({ type: DataType.STRING, allowNull: false })
  employee_nip: string;

  @Column({ type: DataType.TINYINT, allowNull: false })
  rank_type: RankType;

  @Column({
    type: DataType.VIRTUAL,
    get() {
      return getRankTypeEnumLabel(this.getDataValue("rank_type"));
    },
  })
  rank_type_label: string;

  @Column({ type: DataType.STRING, allowNull: false })
  employee_position: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  distribution_pattern: string | null;

  @Column({ type: DataType.JSON, allowNull: false })
  work_result_items: Array<Record<string, unknown>>;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
    get() {
      return getWorkResultRatingLabel(this.getDataValue("work_result_rating"));
    },
    set(value: WorkResultRating) {
      this.setDataValue("work_result_rating", getWorkResultRatingCode(value));
    },
  })
  work_result_rating: WorkResultRating;

  @Column({ type: DataType.JSON, allowNull: false })
  work_behavior_items: Array<Record<string, unknown>>;

  @Column({
    type: DataType.TINYINT,
    allowNull: false,
    get() {
      return getFinalPerformanceRatingLabel(
        this.getDataValue("organization_performance_rating"),
      );
    },
    set(value: FinalPerformanceRating) {
      this.setDataValue(
        "organization_performance_rating",
        getFinalPerformanceRatingCode(value),
      );
    },
  })
  organization_performance_rating: FinalPerformanceRating;

  @Column({ type: DataType.DATE, allowNull: true })
  created_at: Date;

  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW })
  updated_at: Date;

  @BelongsTo(() => User, "user_id")
  user: TypeWrapper<User>;

  @BelongsTo(() => WorkUnit, "work_unit_id")
  work_unit: TypeWrapper<WorkUnit>;
}
