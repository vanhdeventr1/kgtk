import * as Joi from "joi";

export const updateAdminUserSchema = Joi.object({
  name: Joi.string().trim().min(1).required(),
  username: Joi.string().trim().min(3).required(),
  email: Joi.string().email().trim().required(),
}).options({ abortEarly: false });
