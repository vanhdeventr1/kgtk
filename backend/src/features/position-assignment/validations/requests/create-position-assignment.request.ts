import * as Joi from "joi";
import { getPositionAssignmentTypeEnums } from "../../enums/position-assignment-type.enum";
import { getPositionTypeEnums } from "../../enums/position-department.enum";

const validPositionType = getPositionTypeEnums().map((value) => +value.id);
const validPositionAssignmentType = getPositionAssignmentTypeEnums().map(
  (value) => +value.id,
);

export const createPositionAssignmentSchema = Joi.object({
  position_name: Joi.string().trim().required(),
  position_type: Joi.number()
    .valid(...validPositionType)
    .required(),
  position_assignment_type: Joi.number()
    .valid(...validPositionAssignmentType)
    .required(),
  institution_name: Joi.string().trim().required(),
  number_sk: Joi.string().trim().required(),
  position_date: Joi.date().required(),
  url: Joi.string().optional().allow(null, ""),
  file_path: Joi.string().optional().allow(null, ""),
});
