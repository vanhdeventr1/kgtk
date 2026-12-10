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
import { CreateOrganizationHistoryDto } from "./dto/create-organization-history.dto";
import { UpdateOrganizationHistoryDto } from "./dto/update-organization-history.dto";
import { OrganizationHistory } from "./entities/organization-history.entity";
import { OrganizationHistoryService } from "./organization-history.service";
import { organizationHistoryIdParamSchema } from "./validations/params/organization-history-id.param";
import { createOrganizationHistorySchema } from "./validations/requests/create-organization-history.request";
import { updateOrganizationHistorySchema } from "./validations/requests/update-organization-history.request";

@Controller()
export class OrganizationHistoryController {
  constructor(
    private readonly organizationHistoryService: OrganizationHistoryService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createOrganizationHistorySchema))
    createOrganizationHistoryDto: CreateOrganizationHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.organizationHistoryService.create(
      createOrganizationHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post("upload")
  uploadOrganizationDocumentBeforeCreate(@UploadedFile() file: Express.Multer.File) {
    return this.organizationHistoryService.uploadOrganizationDocumentBeforeCreate(file);
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post(":id/upload")
  uploadOrganizationDocument(
    @Param("id", new JoiValidationParamPipe(organizationHistoryIdParamSchema))
    organizationHistory: OrganizationHistory,
    @CurrentUser() user: User,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.organizationHistoryService.uploadOrganizationDocument(
      organizationHistory,
      user,
      file,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.organizationHistoryService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(organizationHistoryIdParamSchema))
    organizationHistory: OrganizationHistory,
    @CurrentUser() user: User,
  ) {
    return this.organizationHistoryService.findOne(organizationHistory, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(organizationHistoryIdParamSchema))
    organizationHistory: OrganizationHistory,
    @Body(new JoiValidationPipe(updateOrganizationHistorySchema))
    updateOrganizationHistoryDto: UpdateOrganizationHistoryDto,
    @CurrentUser() user: User,
  ) {
    return this.organizationHistoryService.update(
      organizationHistory,
      updateOrganizationHistoryDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(organizationHistoryIdParamSchema))
    organizationHistory: OrganizationHistory,
    @CurrentUser() user: User,
  ) {
    return this.organizationHistoryService.remove(organizationHistory, user);
  }
}
