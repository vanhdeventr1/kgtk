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
import { CreatePositionAssignmentDto } from "./dto/create-position-assignment.dto";
import { UpdatePositionAssignmentDto } from "./dto/update-position-assignment.dto";
import { PositionAssignment } from "./entities/position-assignment.entity";
import { PositionAssignmentService } from "./position-assignment.service";
import { positionAssignmentIdParamSchema } from "./validations/params/position-assignment-id.param";
import { createPositionAssignmentSchema } from "./validations/requests/create-position-assignment.request";
import { updatePositionAssignmentSchema } from "./validations/requests/update-position-assignment.request";

@Controller()
export class PositionAssignmentController {
  constructor(
    private readonly positionAssignmentService: PositionAssignmentService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createPositionAssignmentSchema))
    createPositionAssignmentDto: CreatePositionAssignmentDto,
    @CurrentUser() user: User,
  ) {
    return this.positionAssignmentService.create(
      createPositionAssignmentDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post("upload")
  uploadPositionAssignmentDocumentBeforeCreate(@UploadedFile() file: Express.Multer.File) {
    return this.positionAssignmentService.uploadPositionAssignmentDocumentBeforeCreate(file);
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post(":id/upload")
  uploadPositionAssignmentDocument(
    @Param("id", new JoiValidationParamPipe(positionAssignmentIdParamSchema))
    positionAssignment: PositionAssignment,
    @CurrentUser() user: User,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.positionAssignmentService.uploadPositionAssignmentDocument(
      positionAssignment,
      user,
      file,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.positionAssignmentService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(positionAssignmentIdParamSchema))
    positionAssignment: PositionAssignment,
    @CurrentUser() user: User,
  ) {
    return this.positionAssignmentService.findOne(positionAssignment, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(positionAssignmentIdParamSchema))
    positionAssignment: PositionAssignment,
    @Body(new JoiValidationPipe(updatePositionAssignmentSchema))
    updatePositionAssignmentDto: UpdatePositionAssignmentDto,
    @CurrentUser() user: User,
  ) {
    return this.positionAssignmentService.update(
      positionAssignment,
      updatePositionAssignmentDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(positionAssignmentIdParamSchema))
    positionAssignment: PositionAssignment,
    @CurrentUser() user: User,
  ) {
    return this.positionAssignmentService.remove(positionAssignment, user);
  }
}
