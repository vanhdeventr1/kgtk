import * as Joi from "joi";
import { getEducationLevelEnums } from "../../enums/education-level.enum";

const validEducationLevel = getEducationLevelEnums().map((value) => +value.id);

export const createEducationHistorySchema = Joi.object({
  education_level: Joi.number()
    .valid(...validEducationLevel)
    .required(),
  institution_name: Joi.string().trim().required(),
  major: Joi.string().optional().allow(null, ""),
  front_title: Joi.string().optional().allow(null, ""),
  back_title: Joi.string().optional().allow(null, ""),
  graduation_year: Joi.date().optional().allow(null, ""),
  url: Joi.string().required(),
  file_path: Joi.string().required(),
});