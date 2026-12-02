import * as Joi from "joi";
import { getRelationshipStatusEnums } from "../../enums/relationship-status.enum";

const validRelationshipStatus = getRelationshipStatusEnums().map(
  (value) => +value.id,
);

export const createFamilyHistorySchema = Joi.object({
  full_name: Joi.string().trim().required(),
  gender: Joi.string().trim().required(),
  birth_place: Joi.string().optional().allow(null, ""),
  birth_date: Joi.date().optional().allow(null, ""),
  relationship_status: Joi.number()
    .valid(...validRelationshipStatus)
    .required(),
  occupation: Joi.string().optional().allow(null, ""),
});
