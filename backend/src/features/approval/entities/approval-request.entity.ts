import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from "sequelize-typescript";
import { User } from "src/features/user/entities/user.entity";
import { ApprovalStatus } from "../enums/approval-status.enum";

@Table({
  tableName: "approval_requests",
  modelName: "approval_requests",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
})
export class ApprovalRequest extends Model {
  @PrimaryKey
  @Column({ type: DataType.BIGINT, autoIncrement: true })
  id: number;

  @Column({ type: DataType.STRING, allowNull: false })
  entity_type: string;

  @Column({ type: DataType.BIGINT, allowNull: false })
  entity_id: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.BIGINT, allowNull: false })
  submitted_by: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    defaultValue: ApprovalStatus.PENDING,
  })
  status: ApprovalStatus;

  @Column({ type: DataType.JSON, allowNull: false })
  record_snapshot: Record<string, unknown>;

  @Column({ type: DataType.TEXT, allowNull: true })
  note: string | null;

  @ForeignKey(() => User)
  @Column({ type: DataType.BIGINT, allowNull: true })
  reviewed_by: number | null;

  @Column({ type: DataType.DATE, allowNull: true })
  reviewed_at: Date | null;

  @BelongsTo(() => User, "submitted_by")
  submitter: User;

  @BelongsTo(() => User, "reviewed_by")
  reviewer: User;
}
