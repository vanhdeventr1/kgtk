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
import { CreateFamilyHistoryDto } from "./dto/create-family-history.dto";
import { UpdateFamilyHistoryDto } from "./dto/update-family-history.dto";
import { FamilyHistory } from "./entities/family-history.entity";
import { FamilyHistoryService } from "./family-history.service";
import { familyHistoryIdParamSchema } from "./validations/params/family-history-id.param";
import { createFamilyHistorySchema } from "./validations/requests/create-family-history.request";
import { updateFamilyHistorySchema } from "./validations/requests/update-family-history.request";

@Controller()
export class FamilyHistoryController {
  constructor(private readonly familyHistoryService: FamilyHistoryService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createFamilyHistorySchema))
    createFamilyHistoryDto: CreateFamilyHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.familyHistoryService.create(createFamilyHistoryDto, user);
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post("upload")
  uploadFamilyDocument(@UploadedFile() file: Express.Multer.File) {
    return this.familyHistoryService.uploadFamilyDocument(file);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.familyHistoryService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(familyHistoryIdParamSchema))
    familyHistory: FamilyHistory,
    @CurrentUser() user: User,
  ) {
    return this.familyHistoryService.findOne(familyHistory, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(familyHistoryIdParamSchema))
    familyHistory: FamilyHistory,
    @Body(new JoiValidationPipe(updateFamilyHistorySchema))
    updateFamilyHistoryDto: UpdateFamilyHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.familyHistoryService.update(
      familyHistory,
      updateFamilyHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(familyHistoryIdParamSchema))
    familyHistory: FamilyHistory,
    @CurrentUser() user: User,
  ) {
    return this.familyHistoryService.remove(familyHistory, user);
  }
}
