import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../user/entities/user.entity";
import { ProfessionHistory } from "./entities/profession-history.entity";
import { ProfessionHistoryController } from "./profession-history.controller";
import { ProfessionHistoryService } from "./profession-history.service";

@Module({
  imports: [SequelizeModule.forFeature([ProfessionHistory, User])],
  controllers: [ProfessionHistoryController],
  providers: [ProfessionHistoryService],
})
export class ProfessionHistoryModule {}
