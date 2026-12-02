import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../user/entities/user.entity";
import { OrganizationHistory } from "./entities/organization-history.entity";
import { OrganizationHistoryController } from "./organization-history.controller";
import { OrganizationHistoryService } from "./organization-history.service";

@Module({
  imports: [SequelizeModule.forFeature([OrganizationHistory, User])],
  controllers: [OrganizationHistoryController],
  providers: [OrganizationHistoryService],
})
export class OrganizationHistoryModule {}
