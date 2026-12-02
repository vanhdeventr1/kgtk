import * as Joi from "joi";
import { getOrganizationTypeEnums } from "../../enums/organization-type.enum";

const validOrganizationType = getOrganizationTypeEnums().map(
  (value) => +value.id,
);

export const updateOrganizationHistorySchema = Joi.object({
  organization_no: Joi.string().trim().optional().allow(null, ""),
  organization_name: Joi.string().trim().optional(),
  organization_type: Joi.number()
    .valid(...validOrganizationType)
    .optional(),
  organization_position: Joi.string().trim().optional(),
  start_date: Joi.date().optional(),
  end_date: Joi.date().optional(),
  url: Joi.string().optional().allow(null, ""),
  file_path: Joi.string().optional().allow(null, ""),
}).min(1);
