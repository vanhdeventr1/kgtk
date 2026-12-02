import * as Joi from "joi";
import { getCertificateTypeEnums } from "../../enums/certificate-type.enum";

const validCertificateType = getCertificateTypeEnums().map(
  (value) => +value.id,
);

export const createCertificateHistorySchema = Joi.object({
  certificate_name: Joi.string().trim().required(),
  certificate_number: Joi.string().trim().optional().allow(null, ""),
  certificate_type: Joi.number()
    .valid(...validCertificateType)
    .required(),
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
  url: Joi.string().required(),
  file_path: Joi.string().required(),
  note: Joi.string().optional().allow(null, ""),
});
