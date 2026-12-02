import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "../user/entities/user.entity";
import { CertificateHistoryController } from "./certificate-history.controller";
import { CertificateHistoryService } from "./certificate-history.service";
import { CertificateHistory } from "./entities/certificate-history.entity";

@Module({
  imports: [SequelizeModule.forFeature([CertificateHistory, User])],
  controllers: [CertificateHistoryController],
  providers: [CertificateHistoryService],
})
export class CertificateHistoryModule {}
