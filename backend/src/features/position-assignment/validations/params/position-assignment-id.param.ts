import * as Joi from "joi";
import { PositionAssignment } from "../../entities/position-assignment.entity";

export const positionAssignmentIdExternal = async (value) => {
  const positionAssignment = await PositionAssignment.findOne({
    where: { id: value },
  });

  if (!positionAssignment) {
    throw new Joi.ValidationError(
      "any.invalid-position-assignment-id",
      [
        {
          message: "Position assignment not found",
          path: ["id"],
          type: "any.invalid-position-assignment-id",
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

  return positionAssignment;
};

export const positionAssignmentIdParamSchema = Joi.number()
  .required()
  .external(positionAssignmentIdExternal);
