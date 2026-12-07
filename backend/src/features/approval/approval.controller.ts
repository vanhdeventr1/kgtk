import { Body, Controller, Get, Param, Put, UseGuards } from "@nestjs/common";
import * as Joi from "joi";
import { CurrentUser } from "src/cores/decorators/current-user.decorator";
import { JwtAuthGuard } from "src/cores/guards/jwt-auth.guard";
import { JoiValidationPipe } from "src/cores/validators/pipes/joi-validation.pipe";
import { User } from "src/features/user/entities/user.entity";
import { ApprovalService } from "./approval.service";

const noteSchema = Joi.object({
  note: Joi.string().trim().allow("", null).optional(),
});

@Controller()
export class ApprovalController {
  constructor(private readonly approvalService: ApprovalService) {}

  @UseGuards(JwtAuthGuard)
  @Get("pending")
  findPending(@CurrentUser() user: User) {
    return this.approvalService.findPending(user);
  }

  @UseGuards(JwtAuthGuard)
  @Get("mine")
  findMine(@CurrentUser() user: User) {
    return this.approvalService.findMine(user);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id/approve")
  approve(
    @Param("id") id: string,
    @Body(new JoiValidationPipe(noteSchema)) body: { note?: string },
    @CurrentUser() user: User,
  ) {
    return this.approvalService.approve(Number(id), user, body?.note);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id/reject")
  reject(
    @Param("id") id: string,
    @Body(new JoiValidationPipe(noteSchema)) body: { note?: string },
    @CurrentUser() user: User,
  ) {
    return this.approvalService.reject(Number(id), user, body?.note);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id/revision")
  requestRevision(
    @Param("id") id: string,
    @Body(new JoiValidationPipe(noteSchema)) body: { note?: string },
    @CurrentUser() user: User,
  ) {
    return this.approvalService.requestRevision(Number(id), user, body?.note);
  }
}
