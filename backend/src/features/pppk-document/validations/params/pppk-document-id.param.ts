import * as Joi from "joi";
import { PppkDocument } from "../../entities/pppk-document.entity";

export const pppkDocumentIdExternal = async (value) => {
  const pppkDocument = await PppkDocument.findOne({
    where: { id: value },
  });

  if (!pppkDocument) {
    throw new Joi.ValidationError(
      "any.invalid-pppk-document-id",
      [
        {
          message: "PPPK document not found",
          path: ["id"],
          type: "any.invalid-pppk-document-id",
          context: { key: "id", label: "id", value },
        },
      ],
      value,
    );
  }

  return pppkDocument;
};

export const pppkDocumentIdParamSchema = Joi.number()
  .integer()
  .required()
  .external(pppkDocumentIdExternal);
