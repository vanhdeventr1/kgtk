import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { AchievementHistory } from "../achievement-history/entities/achievement-history.entity";
import { ApprovalRequest } from "../approval/entities/approval-request.entity";
import { CertificateHistory } from "../certificate-history/entities/certificate-history.entity";
import { EducationHistory } from "../education-history/entities/education-history.entity";
import { EmployeeHistory } from "../employee-history/entities/employee-history.entity";
import { FamilyHistory } from "../family-history/entities/family-history.entity";
import { OrganizationHistory } from "../organization-history/entities/organization-history.entity";
import { PerformanceHistory } from "../performance-history/entities/performance-history.entity";
import { PeriodicPerformanceHistory } from "../periodic-performance-history/entities/periodic-performance-history.entity";
import { PositionAssignment } from "../position-assignment/entities/position-assignment.entity";
import { PppkDocument } from "../pppk-document/entities/pppk-document.entity";
import { ProfessionHistory } from "../profession-history/entities/profession-history.entity";
import { WorkAssignment } from "../work-assignment/entities/work-assignment.entity";
import { WorkUnit } from "../work-unit/entities/work-unit.entity";
import { User } from "./entities/user.entity";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";

@Module({
  imports: [
    SequelizeModule.forFeature([
      User,
      EmployeeHistory,
      FamilyHistory,
      EducationHistory,
      CertificateHistory,
      ProfessionHistory,
      AchievementHistory,
      OrganizationHistory,
      PositionAssignment,
      WorkAssignment,
      PerformanceHistory,
      PeriodicPerformanceHistory,
      PppkDocument,
      ApprovalRequest,
      WorkUnit,
    ]),
  ],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
