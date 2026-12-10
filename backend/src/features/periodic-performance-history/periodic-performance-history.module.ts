import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../user/entities/user.entity";
import { WorkUnit } from "../work-unit/entities/work-unit.entity";
import { EmployeeHistory } from "../employee-history/entities/employee-history.entity";
import { PositionAssignment } from "../position-assignment/entities/position-assignment.entity";
import { ApprovalRequest } from "../approval/entities/approval-request.entity";
import { PeriodicPerformanceHistory } from "./entities/periodic-performance-history.entity";
import { PeriodicPerformanceHistoryController } from "./periodic-performance-history.controller";
import { PeriodicPerformanceHistoryService } from "./periodic-performance-history.service";

@Module({
  imports: [
    SequelizeModule.forFeature([
      PeriodicPerformanceHistory,
      User,
      WorkUnit,
      EmployeeHistory,
      PositionAssignment,
      ApprovalRequest,
    ]),
  ],
  controllers: [PeriodicPerformanceHistoryController],
  providers: [PeriodicPerformanceHistoryService],
})
export class PeriodicPerformanceHistoryModule {}
