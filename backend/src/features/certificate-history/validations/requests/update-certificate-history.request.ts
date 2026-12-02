import * as Joi from "joi";
import { getCertificateTypeEnums } from "../../enums/certificate-type.enum";

const validCertificateType = getCertificateTypeEnums().map(
  (value) => +value.id,
);

export const updateCertificateHistorySchema = Joi.object({
  certificate_name: Joi.string().trim().optional(),
  certificate_number: Joi.string().trim().optional().allow(null, ""),
  certificate_type: Joi.number()
    .valid(...validCertificateType)
    .optional(),
  organizer: Joi.string().optional().allow(null, ""),
  issued_date: Joi.date().optional().allow(null, ""),
  expired_date: Joi.date()
    .optional()
    .allow(null, "")
    .when("issued_date", {
      is: Joi.date().required(),
      then: Joi.date().min(Joi.ref("issued_date")).allow(null, ""),
    }),
  issued_place: Joi.string().optional().allow(null, ""),
  score: Joi.number().min(0).optional().allow(null, ""),
  url: Joi.string().optional(),
  file_path: Joi.string().optional(),
  note: Joi.string().optional().allow(null, ""),
}).min(1);
