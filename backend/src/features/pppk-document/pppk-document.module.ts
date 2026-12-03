import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { ApprovalRequest } from "../approval/entities/approval-request.entity";
import { EducationHistory } from "../education-history/entities/education-history.entity";
import { User } from "../user/entities/user.entity";
import { PppkDocumentController } from "./pppk-document.controller";
import { PppkDocumentService } from "./pppk-document.service";
import { PppkDocument } from "./entities/pppk-document.entity";

@Module({
  imports: [
    SequelizeModule.forFeature([
      PppkDocument,
      User,
      EducationHistory,
      ApprovalRequest,
    ]),
  ],
  controllers: [PppkDocumentController],
  providers: [PppkDocumentService],
})
export class PppkDocumentModule {}
