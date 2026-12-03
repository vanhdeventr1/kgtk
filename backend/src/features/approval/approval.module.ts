import { Global, Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../user/entities/user.entity";
import { ApprovalController } from "./approval.controller";
import { ApprovalRequest } from "./entities/approval-request.entity";
import { ApprovalService } from "./approval.service";

@Global()
@Module({
  imports: [SequelizeModule.forFeature([ApprovalRequest, User])],
  controllers: [ApprovalController],
  providers: [ApprovalService],
  exports: [ApprovalService],
})
export class ApprovalModule {}
