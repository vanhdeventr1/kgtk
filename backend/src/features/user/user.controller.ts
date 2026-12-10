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
import * as Joi from "joi";
import { CurrentUser } from "src/cores/decorators/current-user.decorator";
import { JwtAuthGuard } from "src/cores/guards/jwt-auth.guard";
import { JoiValidationParamPipe } from "src/cores/validators/pipes/joi-validation-param.pipe";
import { userIdParamSchema } from "../auth/validations/params/user-id.param";
import { UpdateUserDto } from "./dto/update-user.dto";
import { User } from "./entities/user.entity";
import { UserService } from "./user.service";
import { updateUserSchema } from "./validations/requests/update-user.request";
import { FileInterceptor } from "@nestjs/platform-express";
import { changePasswordSchema } from "./validations/requests/change-password.request";
import { JoiValidationPipe } from "src/cores/validators/pipes/joi-validation.pipe";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { CreateAdminUserDto } from "./dto/create-admin-user.dto";
import { UpdateAdminUserDto } from "./dto/update-admin-user.dto";
import { updateAdminUserSchema } from "./validations/requests/update-admin-user.request";

const createAdminUserSchema = Joi.object({
  name: Joi.string().trim().min(1).required(),
  email: Joi.string().email().trim().required(),
  username: Joi.string().trim().min(3).required(),
  password: Joi.string().min(8).required(),
  is_active: Joi.boolean().default(true),
}).options({ abortEarly: false });

const userStatusSchema = Joi.object({
  is_active: Joi.boolean().required(),
}).options({ abortEarly: false });

@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query: any, @CurrentUser() currentUser: User) {
    return this.userService.findAll(query, currentUser);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  createAdminUser(
    @Body(new JoiValidationPipe(createAdminUserSchema)) dto: CreateAdminUserDto,
    @CurrentUser() currentUser: User,
  ) {
    return this.userService.createAdminUser(dto, currentUser);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id/status")
  setActive(
    @Param("id", new JoiValidationParamPipe(userIdParamSchema)) user: User,
    @Body(new JoiValidationPipe(userStatusSchema)) body: { is_active: boolean },
    @CurrentUser() currentUser: User,
  ) {
    return this.userService.setActive(user.id, body.is_active, currentUser);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id/profile")
  getAdminProfile(
    @Param("id", new JoiValidationParamPipe(userIdParamSchema)) user: User,
    @CurrentUser() currentUser: User,
  ) {
    return this.userService.getAdminProfile(user.id, currentUser);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  async findOne(
    @Param("id", new JoiValidationParamPipe(userIdParamSchema))
    user: User,
  ) {
    return this.userService.findOne(user);
  }

  @UseInterceptors(FileInterceptor("file"))
  @UseGuards(JwtAuthGuard)
  @Post(":id/image")
  async uploadProfilePhoto(
    @UploadedFile() file: Express.Multer.File,
    @Param("id", new JoiValidationParamPipe(userIdParamSchema)) user: User,
  ) {
    return this.userService.updatePhotoProfile(user, file);
  }

  @UseInterceptors(FileInterceptor("file"))
  @UseGuards(JwtAuthGuard)
  @Post("image")
  async uploadCurrentUserProfilePhoto(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: User,
  ) {
    return this.userService.updatePhotoProfile(user, file);
  }

  @UseGuards(JwtAuthGuard)
  @Put("change-password")
  async changePassword(
    @Body(new JoiValidationPipe(changePasswordSchema))
    changePasswordDto: ChangePasswordDto,
    @CurrentUser() user: User,
  ) {
    return this.userService.changePassword(user, changePasswordDto);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  updateAdminUser(
    @Param("id", new JoiValidationParamPipe(userIdParamSchema)) user: User,
    @Body(new JoiValidationPipe(updateAdminUserSchema)) dto: UpdateAdminUserDto,
    @CurrentUser() currentUser: User,
  ) {
    return this.userService.updateAdminUser(user.id, dto, currentUser);
  }

  @UseGuards(JwtAuthGuard)
  @Put()
  update(
    @Body(new JoiValidationPipe(updateUserSchema))
    updateUserDto: UpdateUserDto,
    @CurrentUser() user: User,
  ) {
    return this.userService.update(user, updateUserDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  async remove(
    @Param("id", new JoiValidationParamPipe(userIdParamSchema))
    user: User,
    @CurrentUser() currentUser: User,
  ) {
    return this.userService.remove(user, currentUser);
  }
}
