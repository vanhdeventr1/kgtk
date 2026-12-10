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
import { CreatePppkDocumentDto } from "./dto/create-pppk-document.dto";
import { UpdatePppkDocumentDto } from "./dto/update-pppk-document.dto";
import { PppkDocument } from "./entities/pppk-document.entity";
import { PppkDocumentService } from "./pppk-document.service";
import { pppkDocumentIdParamSchema } from "./validations/params/pppk-document-id.param";
import { createPppkDocumentSchema } from "./validations/requests/create-pppk-document.request";
import { updatePppkDocumentSchema } from "./validations/requests/update-pppk-document.request";

@Controller()
export class PppkDocumentController {
  constructor(private readonly pppkDocumentService: PppkDocumentService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationPipe(createPppkDocumentSchema))
    createPppkDocumentDto: CreatePppkDocumentDto,
    @CurrentUser() user: User,
  ) {
    return this.pppkDocumentService.create(createPppkDocumentDto, user);
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("file"))
  @Post("upload")
  uploadDocument(@UploadedFile() file: Express.Multer.File) {
    return this.pppkDocumentService.uploadDocument(file);
  }

  @UseGuards(JwtAuthGuard)
  @Get("admin")
  findAllForAdmin(@CurrentUser() user: User) {
    return this.pppkDocumentService.findAllForAdmin(user);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query, @CurrentUser() user: User) {
    return this.pppkDocumentService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(pppkDocumentIdParamSchema))
    pppkDocument: PppkDocument,
    @CurrentUser() user: User,
  ) {
    return this.pppkDocumentService.findOne(pppkDocument, user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(pppkDocumentIdParamSchema))
    pppkDocument: PppkDocument,
    @Body(new JoiValidationPipe(updatePppkDocumentSchema))
    updatePppkDocumentDto: UpdatePppkDocumentDto,
    @CurrentUser() user: User,
  ) {
    return this.pppkDocumentService.update(
      pppkDocument,
      updatePppkDocumentDto,
      user,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(pppkDocumentIdParamSchema))
    pppkDocument: PppkDocument,
    @CurrentUser() user: User,
  ) {
    return this.pppkDocumentService.remove(pppkDocument, user);
  }
}
