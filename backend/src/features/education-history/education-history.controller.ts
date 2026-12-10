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
import { CreateEducationHistoryDto } from "./dto/create-education-history.dto";
import { UpdateEducationHistoryDto } from "./dto/update-education-history.dto";
import { EducationHistoryService } from "./education-history.service";
import { EducationHistory } from "./entities/education-history.entity";
import { educationHistoryIdParamSchema } from "./validations/params/education-history-id.param";
import { createEducationHistorySchema } from "./validations/requests/create-education-history.request";
import { updateEducationHistorySchema } from "./validations/requests/update-education-history.request";

@Controller()
export class EducationHistoryController {
  constructor(
    private readonly educationHistoryService: EducationHistoryService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createEducationHistorySchema))
    createEducationHistoryDto: CreateEducationHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.educationHistoryService.create(createEducationHistoryDto, user);
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post("upload")
  uploadEducationDocumentBeforeCreate(@UploadedFile() file: Express.Multer.File) {
    return this.educationHistoryService.uploadEducationDocument(file);
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post(":id/upload")
  uploadEducationDocument(@UploadedFile() file: Express.Multer.File) {
    return this.educationHistoryService.uploadEducationDocument(file);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.educationHistoryService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(educationHistoryIdParamSchema))
    educationHistory: EducationHistory,
    @CurrentUser() user: User,
  ) {
    return this.educationHistoryService.findOne(educationHistory, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(educationHistoryIdParamSchema))
    educationHistory: EducationHistory,
    @Body(new JoiValidationPipe(updateEducationHistorySchema))
    updateEducationHistoryDto: UpdateEducationHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.educationHistoryService.update(
      educationHistory,
      updateEducationHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(educationHistoryIdParamSchema))
    educationHistory: EducationHistory,
    @CurrentUser() user: User,
  ) {
    return this.educationHistoryService.remove(educationHistory, user);
  }
}
