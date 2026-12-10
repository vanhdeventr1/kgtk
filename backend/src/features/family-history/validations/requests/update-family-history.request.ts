import * as Joi from "joi";
import { getRelationshipStatusEnums } from "../../enums/relationship-status.enum";

const validRelationshipStatus = getRelationshipStatusEnums().map(
  (value) => +value.id,
);

export const updateFamilyHistorySchema = Joi.object({
  full_name: Joi.string().trim().optional(),
  nik: Joi.string().trim().min(1).optional(),
  url: Joi.string().uri().optional().allow(null, ""),
  file_path: Joi.string().optional().allow(null, ""),
  gender: Joi.string().trim().optional(),
  birth_place: Joi.string().optional().allow(null, ""),
  birth_date: Joi.date().optional().allow(null, ""),
  relationship_status: Joi.number()
    .valid(...validRelationshipStatus)
    .optional(),
  occupation: Joi.string().optional().allow(null, ""),
}).min(1);
