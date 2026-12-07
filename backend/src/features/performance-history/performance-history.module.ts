import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../user/entities/user.entity";
import { WorkUnit } from "../work-unit/entities/work-unit.entity";
import { EmployeeHistory } from "../employee-history/entities/employee-history.entity";
import { PositionAssignment } from "../position-assignment/entities/position-assignment.entity";
import { ApprovalRequest } from "../approval/entities/approval-request.entity";
import { PerformanceHistoryController } from "./performance-history.controller";
import { PerformanceHistoryService } from "./performance-history.service";
import { PerformanceHistory } from "./entities/performance-history.entity";

@Module({
  imports: [
    SequelizeModule.forFeature([
      PerformanceHistory,
      User,
      WorkUnit,
      EmployeeHistory,
      PositionAssignment,
      ApprovalRequest,
    ]),
  ],
  controllers: [PerformanceHistoryController],
  providers: [PerformanceHistoryService],
})
export class PerformanceHistoryModule {}
