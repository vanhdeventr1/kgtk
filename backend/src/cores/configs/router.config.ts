import { RouterModule } from "@nestjs/core";
import { AchievementHistoryModule } from "src/features/achievement-history/achievement-history.module";
import { ApprovalModule } from "src/features/approval/approval.module";
import { AuthModule } from "src/features/auth/auth.module";
import { CertificateHistoryModule } from "src/features/certificate-history/certificate-history.module";
import { EducationHistoryModule } from "src/features/education-history/education-history.module";
import { EmployeeHistoryModule } from "src/features/employee-history/employee-history.module";
import { FamilyHistoryModule } from "src/features/family-history/family-history.module";
import { NotificationModule } from "src/features/notification/public/notification.module";
import { OrganizationHistoryModule } from "src/features/organization-history/organization-history.module";
import { PerformanceHistoryModule } from "src/features/performance-history/performance-history.module";
import { PeriodicPerformanceHistoryModule } from "src/features/periodic-performance-history/periodic-performance-history.module";
import { PppkDocumentModule } from "src/features/pppk-document/pppk-document.module";
import { PositionAssignmentModule } from "src/features/position-assignment/position-assignment.module";
import { ProfessionHistoryModule } from "src/features/profession-history/profession-history.module";
import { UserModule } from "src/features/user/user.module";
import { WorkAssignmentModule } from "src/features/work-assignment/work-assignment.module";
import { WorkUnitModule } from "src/features/work-unit/work-unit.module";

export default RouterModule.register([
  {
    path: "/api/v1",
    children: [
      {
        path: "auth",
        module: AuthModule,
      },
      {
        path: "users",
        module: UserModule,
      },
      {
        path: "employee-histories",
        module: EmployeeHistoryModule,
      },
      {
        path: "work-units",
        module: WorkUnitModule,
      },
      {
        path: "notifications",
        module: NotificationModule,
      },
      {
        path: "approvals",
        module: ApprovalModule,
      },
      {
        path: "family-histories",
        module: FamilyHistoryModule,
      },
      {
        path: "certificate-histories",
        module: CertificateHistoryModule,
      },
      {
        path: "education-histories",
        module: EducationHistoryModule,
      },
      {
        path: "profession-histories",
        module: ProfessionHistoryModule,
      },
      {
        path: "achievement-histories",
        module: AchievementHistoryModule,
      },
      {
        path: "position-assignments",
        module: PositionAssignmentModule,
      },
      {
        path: "organization-histories",
        module: OrganizationHistoryModule,
      },
      {
        path: "work-assignments",
        module: WorkAssignmentModule,
      },
      {
        path: "periodic-performance-histories",
        module: PeriodicPerformanceHistoryModule,
      },
      {
        path: "performance-histories",
        module: PerformanceHistoryModule,
      },
      {
        path: "pppk-documents",
        module: PppkDocumentModule,
      },
    ],
  },
]);
