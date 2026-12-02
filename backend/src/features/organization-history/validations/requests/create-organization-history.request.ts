import * as Joi from "joi";
import { getOrganizationTypeEnums } from "../../enums/organization-type.enum";

const validOrganizationType = getOrganizationTypeEnums().map(
  (value) => +value.id,
);

export const createOrganizationHistorySchema = Joi.object({
  organization_no: Joi.string().trim().optional().allow(null, ""),
  organization_name: Joi.string().trim().required(),
  organization_type: Joi.number()
    .valid(...validOrganizationType)
    .required(),
  organization_position: Joi.string().trim().required(),
  start_date: Joi.date().required(),
  end_date: Joi.date().min(Joi.ref("start_date")).required(),
  url: Joi.string().optional().allow(null, ""),
  file_path: Joi.string().optional().allow(null, ""),
});
