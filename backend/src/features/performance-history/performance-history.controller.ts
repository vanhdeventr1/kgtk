import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import { CurrentUser } from "src/cores/decorators/current-user.decorator";
import { JwtAuthGuard } from "src/cores/guards/jwt-auth.guard";
import { JoiValidationParamPipe } from "src/cores/validators/pipes/joi-validation-param.pipe";
import { JoiValidationPipe } from "src/cores/validators/pipes/joi-validation.pipe";
import { User } from "../user/entities/user.entity";
import { CreatePerformanceHistoryDto } from "./dto/create-performance-history.dto";
import { UpdatePerformanceHistoryDto } from "./dto/update-performance-history.dto";
import { PerformanceHistory } from "./entities/performance-history.entity";
import { PerformanceHistoryService } from "./performance-history.service";
import { performanceHistoryIdParamSchema } from "./validations/params/performance-history-id.param";
import { createPerformanceHistorySchema } from "./validations/requests/create-performance-history.request";
import { updatePerformanceHistorySchema } from "./validations/requests/update-performance-history.request";

@Controller()
export class PerformanceHistoryController {
  constructor(
    private readonly performanceHistoryService: PerformanceHistoryService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createPerformanceHistorySchema))
    createPerformanceHistoryDto: CreatePerformanceHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.performanceHistoryService.create(
      createPerformanceHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.performanceHistoryService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(performanceHistoryIdParamSchema))
    assessment: PerformanceHistory,
    @CurrentUser() user: User,
  ) {
    return this.performanceHistoryService.findOne(assessment, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(performanceHistoryIdParamSchema))
    assessment: PerformanceHistory,
    @Body(new JoiValidationPipe(updatePerformanceHistorySchema))
    updatePerformanceHistoryDto: UpdatePerformanceHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.performanceHistoryService.update(
      assessment,
      updatePerformanceHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(performanceHistoryIdParamSchema))
    assessment: PerformanceHistory,
    @CurrentUser() user: User,
  ) {
    return this.performanceHistoryService.remove(assessment, user);
  }
}
