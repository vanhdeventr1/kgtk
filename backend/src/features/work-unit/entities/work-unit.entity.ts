import { Column, DataType, Model, Table } from "sequelize-typescript";

@Table({
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "update_at",
  tableName: "work_units",
  modelName: "work_units",
})
export class WorkUnit extends Model {
  @Column({
    type: DataType.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  unit_code: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  unit_name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  description: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  is_active: boolean;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  created_at: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  update_at: Date;
}
