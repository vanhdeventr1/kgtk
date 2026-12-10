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
import { AchievementHistoryService } from "./achievement-history.service";
import { CreateAchievementHistoryDto } from "./dto/create-achievement-history.dto";
import { UpdateAchievementHistoryDto } from "./dto/update-achievement-history.dto";
import { AchievementHistory } from "./entities/achievement-history.entity";
import { achievementHistoryIdParamSchema } from "./validations/params/achievement-history-id.param";
import { createAchievementHistorySchema } from "./validations/requests/create-achievement-history.request";
import { updateAchievementHistorySchema } from "./validations/requests/update-achievement-history.request";

@Controller()
export class AchievementHistoryController {
  constructor(
    private readonly achievementHistoryService: AchievementHistoryService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createAchievementHistorySchema))
    createAchievementHistoryDto: CreateAchievementHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.achievementHistoryService.create(
      createAchievementHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post("upload")
  uploadAchievementDocumentBeforeCreate(@UploadedFile() file: Express.Multer.File) {
    return this.achievementHistoryService.uploadAchievementDocument(file);
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post(":id/upload")
  uploadAchievementDocument(@UploadedFile() file: Express.Multer.File) {
    return this.achievementHistoryService.uploadAchievementDocument(file);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.achievementHistoryService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(achievementHistoryIdParamSchema))
    achievementHistory: AchievementHistory,
    @CurrentUser() user: User,
  ) {
    return this.achievementHistoryService.findOne(achievementHistory, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(achievementHistoryIdParamSchema))
    achievementHistory: AchievementHistory,
    @Body(new JoiValidationPipe(updateAchievementHistorySchema))
    updateAchievementHistoryDto: UpdateAchievementHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.achievementHistoryService.update(
      achievementHistory,
      updateAchievementHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(achievementHistoryIdParamSchema))
    achievementHistory: AchievementHistory,
    @CurrentUser() user: User,
  ) {
    return this.achievementHistoryService.remove(achievementHistory, user);
  }
}
