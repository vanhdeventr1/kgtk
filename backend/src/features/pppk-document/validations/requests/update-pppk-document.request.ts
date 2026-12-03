import * as Joi from "joi";
import { getPppkDocumentTypeEnums } from "../../enums/pppk-document-type.enum";

const validPppkDocumentType = getPppkDocumentTypeEnums().map(
  (value) => +value.id,
);

export const updatePppkDocumentSchema = Joi.object({
  document_type: Joi.number()
    .valid(...validPppkDocumentType)
    .optional(),
  url: Joi.string().optional(),
  file_path: Joi.string().optional(),
}).min(1);
