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
import { CreateWorkUnitDto } from "./dto/create-work-unit.dto";
import { UpdateWorkUnitDto } from "./dto/update-work-unit.dto";
import { WorkUnit } from "./entities/work-unit.entity";
import { workUnitIdParamSchema } from "./validations/params/work-unit-id.param";
import { createWorkUnitSchema } from "./validations/requests/create-work-unit.request";
import { updateWorkUnitSchema } from "./validations/requests/update-work-unit.request";
import { WorkUnitService } from "./work-unit.service";

@Controller()
export class WorkUnitController {
  constructor(private readonly workUnitService: WorkUnitService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createWorkUnitSchema))
    createWorkUnitDto: CreateWorkUnitDto,
    @CurrentUser() user: User,
  ) {
    return this.workUnitService.create(createWorkUnitDto, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.workUnitService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(workUnitIdParamSchema))
    workUnit: WorkUnit,
    @CurrentUser() user: User,
  ) {
    return this.workUnitService.findOne(workUnit, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(workUnitIdParamSchema))
    workUnit: WorkUnit,
    @Body(new JoiValidationPipe(updateWorkUnitSchema))
    updateWorkUnitDto: UpdateWorkUnitDto,
    @CurrentUser() user: User,
  ) {
    return this.workUnitService.update(workUnit, updateWorkUnitDto, user);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(workUnitIdParamSchema))
    workUnit: WorkUnit,
    @CurrentUser() user: User,
  ) {
    return this.workUnitService.remove(workUnit, user);
  }
}
