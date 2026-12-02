import * as Joi from "joi";
import { getProfessionClassificationEnums } from "../../enums/profession-classification.enum";

const validProfessionClassification = getProfessionClassificationEnums().map(
  (value) => +value.id,
);

export const updateProfessionHistorySchema = Joi.object({
  profession_name: Joi.string().trim().optional(),
  certificate_number: Joi.string().trim().optional(),
  certificate_date: Joi.date().optional(),
  institution: Joi.string().optional().allow(null, ""),
  profession_classification: Joi.number()
    .valid(...validProfessionClassification)
    .optional(),
  front_title: Joi.string().optional().allow(null, ""),
  back_title: Joi.string().optional().allow(null, ""),
  url: Joi.string().optional(),
  file_path: Joi.string().optional(),
}).min(1);
