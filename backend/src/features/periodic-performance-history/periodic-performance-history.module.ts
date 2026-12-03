import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../user/entities/user.entity";
import { WorkUnit } from "../work-unit/entities/work-unit.entity";
import { EmployeeHistory } from "../employee-history/entities/employee-history.entity";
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
    ]),
  ],
  controllers: [PeriodicPerformanceHistoryController],
  providers: [PeriodicPerformanceHistoryService],
})
export class PeriodicPerformanceHistoryModule {}
