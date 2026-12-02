import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../user/entities/user.entity";
import { FamilyHistory } from "./entities/family-history.entity";
import { FamilyHistoryController } from "./family-history.controller";
import { FamilyHistoryService } from "./family-history.service";

@Module({
  imports: [SequelizeModule.forFeature([FamilyHistory, User])],
  controllers: [FamilyHistoryController],
  providers: [FamilyHistoryService],
})
export class FamilyHistoryModule {}
