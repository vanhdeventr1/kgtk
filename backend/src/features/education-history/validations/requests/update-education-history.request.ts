import * as Joi from "joi";
import { getEducationLevelEnums } from "../../enums/education-level.enum";

const validEducationLevel = getEducationLevelEnums().map((value) => +value.id);

export const updateEducationHistorySchema = Joi.object({
  education_level: Joi.number()
    .valid(...validEducationLevel)
    .optional(),
  institution_name: Joi.string().trim().optional(),
  major: Joi.string().optional().allow(null, ""),
  front_title: Joi.string().optional().allow(null, ""),
  back_title: Joi.string().optional().allow(null, ""),
  graduation_year: Joi.date().optional().allow(null, ""),
  url: Joi.string().optional(),
  file_path: Joi.string().optional(),
}).min(1);
