import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { AchievementHistory } from "../achievement-history/entities/achievement-history.entity";
import { ApprovalRequest } from "../approval/entities/approval-request.entity";
import { CertificateHistory } from "../certificate-history/entities/certificate-history.entity";
import { EducationHistory } from "../education-history/entities/education-history.entity";
import { PerformanceHistory } from "../performance-history/entities/performance-history.entity";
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
      CertificateHistory,
      AchievementHistory,
      PerformanceHistory,
    ]),
  ],
  controllers: [PppkDocumentController],
  providers: [PppkDocumentService],
})
export class PppkDocumentModule {}
