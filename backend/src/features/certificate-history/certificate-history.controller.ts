import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { CurrentUser } from "src/cores/decorators/current-user.decorator";
import { JwtAuthGuard } from "src/cores/guards/jwt-auth.guard";
import { JoiValidationParamPipe } from "src/cores/validators/pipes/joi-validation-param.pipe";
import { JoiValidationPipe } from "src/cores/validators/pipes/joi-validation.pipe";
import { User } from "../user/entities/user.entity";
import { CertificateHistoryService } from "./certificate-history.service";
import { CreateCertificateHistoryDto } from "./dto/create-certificate-history.dto";
import { UpdateCertificateHistoryDto } from "./dto/update-certificate-history.dto";
import { CertificateHistory } from "./entities/certificate-history.entity";
import { certificateHistoryIdParamSchema } from "./validations/params/certificate-history-id.param";
import { createCertificateHistorySchema } from "./validations/requests/create-certificate-history.request";
import { updateCertificateHistorySchema } from "./validations/requests/update-certificate-history.request";

@Controller()
export class CertificateHistoryController {
  constructor(
    private readonly certificateHistoryService: CertificateHistoryService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createCertificateHistorySchema))
    createCertificateHistoryDto: CreateCertificateHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.certificateHistoryService.create(
      createCertificateHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post("upload")
  uploadCertificateBeforeCreate(@UploadedFile() file: Express.Multer.File) {
    return this.certificateHistoryService.uploadCertificate(file);
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post(":id/upload")
  uploadCertificate(@UploadedFile() file: Express.Multer.File) {
    return this.certificateHistoryService.uploadCertificate(file);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.certificateHistoryService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(certificateHistoryIdParamSchema))
    certificateHistory: CertificateHistory,
    @CurrentUser() user: User,
  ) {
    return this.certificateHistoryService.findOne(certificateHistory, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(certificateHistoryIdParamSchema))
    certificateHistory: CertificateHistory,
    @Body(new JoiValidationPipe(updateCertificateHistorySchema))
    updateCertificateHistoryDto: UpdateCertificateHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.certificateHistoryService.update(
      certificateHistory,
      updateCertificateHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(certificateHistoryIdParamSchema))
    certificateHistory: CertificateHistory,
    @CurrentUser() user: User,
  ) {
    return this.certificateHistoryService.remove(certificateHistory, user);
  }
}
