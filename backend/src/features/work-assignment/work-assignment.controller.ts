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
import { CreateWorkAssignmentDto } from "./dto/create-work-assignment.dto";
import { UpdateWorkAssignmentDto } from "./dto/update-work-assignment.dto";
import { WorkAssignment } from "./entities/work-assignment.entity";
import { workAssignmentIdParamSchema } from "./validations/params/work-assignment-id.param";
import { createWorkAssignmentSchema } from "./validations/requests/create-work-assignment.request";
import { updateWorkAssignmentSchema } from "./validations/requests/update-work-assignment.request";
import { WorkAssignmentService } from "./work-assignment.service";

@Controller()
export class WorkAssignmentController {
  constructor(private readonly workAssignmentService: WorkAssignmentService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createWorkAssignmentSchema))
    createWorkAssignmentDto: CreateWorkAssignmentDto,
    @CurrentUser() user: User,
  ) {
    return this.workAssignmentService.create(createWorkAssignmentDto, user);
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post("upload")
  uploadWorkAssignmentDocumentBeforeCreate(@UploadedFile() file: Express.Multer.File) {
    return this.workAssignmentService.uploadWorkAssignmentDocumentBeforeCreate(file);
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post(":id/upload")
  uploadWorkAssignmentDocument(
    @Param("id", new JoiValidationParamPipe(workAssignmentIdParamSchema))
    workAssignment: WorkAssignment,
    @CurrentUser() user: User,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.workAssignmentService.uploadWorkAssignmentDocument(
      workAssignment,
      user,
      file,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.workAssignmentService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(workAssignmentIdParamSchema))
    workAssignment: WorkAssignment,
    @CurrentUser() user: User,
  ) {
    return this.workAssignmentService.findOne(workAssignment, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(workAssignmentIdParamSchema))
    workAssignment: WorkAssignment,
    @Body(new JoiValidationPipe(updateWorkAssignmentSchema))
    updateWorkAssignmentDto: UpdateWorkAssignmentDto,
    @CurrentUser() user: User,
  ) {
    return this.workAssignmentService.update(
      workAssignment,
      updateWorkAssignmentDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(workAssignmentIdParamSchema))
    workAssignment: WorkAssignment,
    @CurrentUser() user: User,
  ) {
    return this.workAssignmentService.remove(workAssignment, user);
  }
}
