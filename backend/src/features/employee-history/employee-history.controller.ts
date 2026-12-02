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
import { CreateEmployeeHistoryDto } from "./dto/create-employee-history.dto";
import { UpdateEmployeeHistoryDto } from "./dto/update-employee-history.dto";
import { EmployeeHistoryService } from "./employee-history.service";
import { EmployeeHistory } from "./entities/employee-history.entity";
import { employeeHistoryIdParamSchema } from "./validations/params/employee-history-id.param";
import { createEmployeeHistorySchema } from "./validations/requests/create-employee-history.request";
import { updateEmployeeHistorySchema } from "./validations/requests/update-employee-history.request";

@Controller()
export class EmployeeHistoryController {
  constructor(
    private readonly employeeHistoryService: EmployeeHistoryService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createEmployeeHistorySchema))
    createEmployeeHistoryDto: CreateEmployeeHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.employeeHistoryService.create(createEmployeeHistoryDto, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.employeeHistoryService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(employeeHistoryIdParamSchema))
    employeeHistory: EmployeeHistory,
    @CurrentUser() user: User,
  ) {
    return this.employeeHistoryService.findOne(employeeHistory, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(employeeHistoryIdParamSchema))
    employeeHistory: EmployeeHistory,
    @Body(new JoiValidationPipe(updateEmployeeHistorySchema))
    updateEmployeeHistoryDto: UpdateEmployeeHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.employeeHistoryService.update(
      employeeHistory,
      updateEmployeeHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(employeeHistoryIdParamSchema))
    employeeHistory: EmployeeHistory,
    @CurrentUser() user: User,
  ) {
    return this.employeeHistoryService.remove(employeeHistory, user);
  }
}
