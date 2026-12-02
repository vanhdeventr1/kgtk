import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../user/entities/user.entity";
import { AchievementHistoryController } from "./achievement-history.controller";
import { AchievementHistoryService } from "./achievement-history.service";
import { AchievementHistory } from "./entities/achievement-history.entity";

@Module({
  imports: [SequelizeModule.forFeature([AchievementHistory, User])],
  controllers: [AchievementHistoryController],
  providers: [AchievementHistoryService],
})
export class AchievementHistoryModule {}
