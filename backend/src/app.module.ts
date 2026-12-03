import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { PassportModule } from "@nestjs/passport";
import { SequelizeModule } from "@nestjs/sequelize";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import routerConfig from "./cores/configs/router.config";
import { sequelizeConfigAsync } from "./cores/configs/sequelize.config";
import { NotificationListener } from "./cores/event-emitter/notification.listener";
import { ResponseModule } from "./cores/modules/response/response.module";
import { AchievementHistoryModule } from "./features/achievement-history/achievement-history.module";
import { ApprovalModule } from "./features/approval/approval.module";
import { AuthModule } from "./features/auth/auth.module";
import { CertificateHistoryModule } from "./features/certificate-history/certificate-history.module";
import { EducationHistoryModule } from "./features/education-history/education-history.module";
import { EmployeeHistoryModule } from "./features/employee-history/employee-history.module";
import { FamilyHistoryModule } from "./features/family-history/family-history.module";
import { NotificationModule } from "./features/notification/public/notification.module";
import { OrganizationHistoryModule } from "./features/organization-history/organization-history.module";
import { PerformanceHistoryModule } from "./features/performance-history/performance-history.module";
import { PeriodicPerformanceHistoryModule } from "./features/periodic-performance-history/periodic-performance-history.module";
import { PppkDocumentModule } from "./features/pppk-document/pppk-document.module";
import { PositionAssignmentModule } from "./features/position-assignment/position-assignment.module";
import { ProfessionHistoryModule } from "./features/profession-history/profession-history.module";
import { UserModule } from "./features/user/user.module";
import { WorkAssignmentModule } from "./features/work-assignment/work-assignment.module";
import { WorkUnitModule } from "./features/work-unit/work-unit.module";

@Module({
  imports: [
    PassportModule,
    ConfigModule.forRoot({
      envFilePath: ".env",
      isGlobal: true,
      cache: true,
    }),
    SequelizeModule.forRootAsync(sequelizeConfigAsync),
    EventEmitterModule.forRoot(),
    routerConfig,
    AuthModule,
    ResponseModule,
    NotificationModule,
    UserModule,
    EmployeeHistoryModule,
    WorkUnitModule,
    FamilyHistoryModule,
    CertificateHistoryModule,
    EducationHistoryModule,
    ProfessionHistoryModule,
    AchievementHistoryModule,
    ApprovalModule,
    PositionAssignmentModule,
    OrganizationHistoryModule,
    WorkAssignmentModule,
    PeriodicPerformanceHistoryModule,
    PerformanceHistoryModule,
    PppkDocumentModule,
  ],
  controllers: [AppController],
  providers: [AppService, NotificationListener],
})
export class AppModule {}
