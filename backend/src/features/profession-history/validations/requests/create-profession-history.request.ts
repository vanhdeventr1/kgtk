import * as Joi from "joi";
import { getProfessionClassificationEnums } from "../../enums/profession-classification.enum";

const validProfessionClassification = getProfessionClassificationEnums().map(
  (value) => +value.id,
);

export const createProfessionHistorySchema = Joi.object({
  profession_name: Joi.string().trim().required(),
  certificate_number: Joi.string().trim().required(),
  certificate_date: Joi.date().required(),
  institution: Joi.string().optional().allow(null, ""),
  profession_classification: Joi.number()
    .valid(...validProfessionClassification)
    .required(),
  front_title: Joi.string().optional().allow(null, ""),
  back_title: Joi.string().optional().allow(null, ""),
  url: Joi.string().required(),
  file_path: Joi.string().required(),
});
