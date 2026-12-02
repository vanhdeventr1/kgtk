import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../user/entities/user.entity";
import { EducationHistoryController } from "./education-history.controller";
import { EducationHistoryService } from "./education-history.service";
import { EducationHistory } from "./entities/education-history.entity";

@Module({
  imports: [SequelizeModule.forFeature([EducationHistory, User])],
  controllers: [EducationHistoryController],
  providers: [EducationHistoryService],
})
export class EducationHistoryModule {}
