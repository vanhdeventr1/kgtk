import * as Joi from "joi";
import { WorkAssignment } from "../../entities/work-assignment.entity";

export const workAssignmentIdExternal = async (value) => {
  const workAssignment = await WorkAssignment.findOne({
    where: { id: value },
  });

  if (!workAssignment) {
    throw new Joi.ValidationError(
      "any.invalid-work-assignment-id",
      [
        {
          message: "Work assignment not found",
          path: ["id"],
          type: "any.invalid-work-assignment-id",
          context: {
            key: "id",
            label: "id",
            value,
          },
        },
      ],
      value,
    );
  }

  return workAssignment;
};

export const workAssignmentIdParamSchema = Joi.number()
  .required()
  .external(workAssignmentIdExternal);
