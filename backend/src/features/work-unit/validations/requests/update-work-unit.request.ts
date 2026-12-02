import * as Joi from "joi";

export const updateWorkUnitSchema = Joi.object({
  unit_code: Joi.string().required(),
  unit_name: Joi.string().required(),
  description: Joi.string().optional().allow(null, ""),
  is_active: Joi.boolean().optional(),
});
