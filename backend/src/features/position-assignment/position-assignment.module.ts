import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../user/entities/user.entity";
import { PositionAssignment } from "./entities/position-assignment.entity";
import { PositionAssignmentController } from "./position-assignment.controller";
import { PositionAssignmentService } from "./position-assignment.service";

@Module({
  imports: [SequelizeModule.forFeature([PositionAssignment, User])],
  controllers: [PositionAssignmentController],
  providers: [PositionAssignmentService],
})
export class PositionAssignmentModule {}
