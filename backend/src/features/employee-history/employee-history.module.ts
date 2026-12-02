import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { User } from "../user/entities/user.entity";
import { EmployeeHistoryController } from "./employee-history.controller";
import { EmployeeHistoryService } from "./employee-history.service";
import { EmployeeHistory } from "./entities/employee-history.entity";

@Module({
  imports: [SequelizeModule.forFeature([EmployeeHistory, User])],
  controllers: [EmployeeHistoryController],
  providers: [EmployeeHistoryService, ResponseHelper],
})
export class EmployeeHistoryModule {}
