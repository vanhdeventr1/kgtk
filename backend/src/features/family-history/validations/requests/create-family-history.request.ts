import * as Joi from "joi";
import RelationshipStatus, {
  getRelationshipStatusEnums,
} from "../../enums/relationship-status.enum";

const validRelationshipStatus = getRelationshipStatusEnums().map(
  (value) => +value.id,
);

export const createFamilyHistorySchema = Joi.object({
  full_name: Joi.string().trim().required(),
  nik: Joi.string().trim().min(1).required(),
  url: Joi.string().uri().when("relationship_status", {
    is: RelationshipStatus.SPOUSE,
    then: Joi.required(),
    otherwise: Joi.optional().allow(null, ""),
  }),
  file_path: Joi.string().when("relationship_status", {
    is: RelationshipStatus.SPOUSE,
    then: Joi.required(),
    otherwise: Joi.optional().allow(null, ""),
  }),
  gender: Joi.string().trim().required(),
  birth_place: Joi.string().optional().allow(null, ""),
  birth_date: Joi.date().optional().allow(null, ""),
  relationship_status: Joi.number()
    .valid(...validRelationshipStatus)
    .required(),
  occupation: Joi.string().optional().allow(null, ""),
});
