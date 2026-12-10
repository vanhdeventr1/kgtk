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
import { CreateProfessionHistoryDto } from "./dto/create-profession-history.dto";
import { UpdateProfessionHistoryDto } from "./dto/update-profession-history.dto";
import { ProfessionHistory } from "./entities/profession-history.entity";
import { ProfessionHistoryService } from "./profession-history.service";
import { professionHistoryIdParamSchema } from "./validations/params/profession-history-id.param";
import { createProfessionHistorySchema } from "./validations/requests/create-profession-history.request";
import { updateProfessionHistorySchema } from "./validations/requests/update-profession-history.request";

@Controller()
export class ProfessionHistoryController {
  constructor(
    private readonly professionHistoryService: ProfessionHistoryService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createProfessionHistorySchema))
    createProfessionHistoryDto: CreateProfessionHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.professionHistoryService.create(
      createProfessionHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post("upload")
  uploadProfessionDocumentBeforeCreate(@UploadedFile() file: Express.Multer.File) {
    return this.professionHistoryService.uploadProfessionDocument(file);
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post(":id/upload")
  uploadProfessionDocument(@UploadedFile() file: Express.Multer.File) {
    return this.professionHistoryService.uploadProfessionDocument(file);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.professionHistoryService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(professionHistoryIdParamSchema))
    professionHistory: ProfessionHistory,
    @CurrentUser() user: User,
  ) {
    return this.professionHistoryService.findOne(professionHistory, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(professionHistoryIdParamSchema))
    professionHistory: ProfessionHistory,
    @Body(new JoiValidationPipe(updateProfessionHistorySchema))
    updateProfessionHistoryDto: UpdateProfessionHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.professionHistoryService.update(
      professionHistory,
      updateProfessionHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(professionHistoryIdParamSchema))
    professionHistory: ProfessionHistory,
    @CurrentUser() user: User,
  ) {
    return this.professionHistoryService.remove(professionHistory, user);
  }
}
