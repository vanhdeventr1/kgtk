import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { WorkUnit } from "./entities/work-unit.entity";
import { WorkUnitController } from "./work-unit.controller";
import { WorkUnitService } from "./work-unit.service";

@Module({
  imports: [SequelizeModule.forFeature([WorkUnit])],
  controllers: [WorkUnitController],
  providers: [WorkUnitService],
})
export class WorkUnitModule {}
