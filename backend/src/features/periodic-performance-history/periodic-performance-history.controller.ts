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
import { CreatePeriodicPerformanceHistoryDto } from "./dto/create-periodic-performance-history.dto";
import { UpdatePeriodicPerformanceHistoryDto } from "./dto/update-periodic-performance-history.dto";
import { PeriodicPerformanceHistory } from "./entities/periodic-performance-history.entity";
import { PeriodicPerformanceHistoryService } from "./periodic-performance-history.service";
import { periodicPerformanceHistoryIdParamSchema } from "./validations/params/periodic-performance-history-id.param";
import { createPeriodicPerformanceHistorySchema } from "./validations/requests/create-periodic-performance-history.request";
import { updatePeriodicPerformanceHistorySchema } from "./validations/requests/update-periodic-performance-history.request";

@Controller()
export class PeriodicPerformanceHistoryController {
  constructor(
    private readonly periodicPerformanceHistoryService: PeriodicPerformanceHistoryService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createPeriodicPerformanceHistorySchema))
    createPeriodicPerformanceHistoryDto: CreatePeriodicPerformanceHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.periodicPerformanceHistoryService.create(
      createPeriodicPerformanceHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.periodicPerformanceHistoryService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param(
      "id",
      new JoiValidationParamPipe(periodicPerformanceHistoryIdParamSchema),
    )
    periodicPerformanceHistory: PeriodicPerformanceHistory,
    @CurrentUser() user: User,
  ) {
    return this.periodicPerformanceHistoryService.findOne(
      periodicPerformanceHistory,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param(
      "id",
      new JoiValidationParamPipe(periodicPerformanceHistoryIdParamSchema),
    )
    periodicPerformanceHistory: PeriodicPerformanceHistory,
    @Body(new JoiValidationPipe(updatePeriodicPerformanceHistorySchema))
    updatePeriodicPerformanceHistoryDto: UpdatePeriodicPerformanceHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.periodicPerformanceHistoryService.update(
      periodicPerformanceHistory,
      updatePeriodicPerformanceHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param(
      "id",
      new JoiValidationParamPipe(periodicPerformanceHistoryIdParamSchema),
    )
    periodicPerformanceHistory: PeriodicPerformanceHistory,
    @CurrentUser() user: User,
  ) {
    return this.periodicPerformanceHistoryService.remove(
      periodicPerformanceHistory,
      user,
    );
  }
}
