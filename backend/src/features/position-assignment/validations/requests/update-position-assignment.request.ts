import * as Joi from "joi";
import { getPositionAssignmentTypeEnums } from "../../enums/position-assignment-type.enum";
import { getPositionTypeEnums } from "../../enums/position-department.enum";

const validPositionType = getPositionTypeEnums().map((value) => +value.id);
const validPositionAssignmentType = getPositionAssignmentTypeEnums().map(
  (value) => +value.id,
);

export const updatePositionAssignmentSchema = Joi.object({
  position_name: Joi.string().trim().optional(),
  position_type: Joi.number()
    .valid(...validPositionType)
    .optional(),
  position_assignment_type: Joi.number()
    .valid(...validPositionAssignmentType)
    .optional(),
  institution_name: Joi.string().trim().optional(),
  number_sk: Joi.string().trim().optional(),
  position_date: Joi.date().optional(),
  url: Joi.string().optional().allow(null, ""),
  file_path: Joi.string().optional().allow(null, ""),
}).min(1);
