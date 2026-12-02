import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../user/entities/user.entity";
import { WorkAssignment } from "./entities/work-assignment.entity";
import { WorkAssignmentController } from "./work-assignment.controller";
import { WorkAssignmentService } from "./work-assignment.service";

@Module({
  imports: [SequelizeModule.forFeature([WorkAssignment, User])],
  controllers: [WorkAssignmentController],
  providers: [WorkAssignmentService],
})
export class WorkAssignmentModule {}
