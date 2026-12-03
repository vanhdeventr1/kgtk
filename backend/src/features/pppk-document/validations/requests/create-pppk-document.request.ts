import * as Joi from "joi";
import { getPppkDocumentTypeEnums } from "../../enums/pppk-document-type.enum";

const validPppkDocumentType = getPppkDocumentTypeEnums().map(
  (value) => +value.id,
);

export const createPppkDocumentSchema = Joi.object({
  document_type: Joi.number()
    .valid(...validPppkDocumentType)
    .required(),
  url: Joi.string().required(),
  file_path: Joi.string().required(),
});
