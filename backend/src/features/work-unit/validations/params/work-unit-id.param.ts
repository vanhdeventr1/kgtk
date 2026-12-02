import * as Joi from "joi";
import { WorkUnit } from "../../entities/work-unit.entity";

export const workUnitIdExternal = async (value) => {
  const workUnit = await WorkUnit.findOne({
    where: { id: value },
  });

  if (!workUnit) {
    throw new Joi.ValidationError(
      "any.invalid-work-unit-id",
      [
        {
          message: "Work unit not found",
          path: ["id"],
          type: "any.invalid-work-unit-id",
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

  return workUnit;
};

export const workUnitIdParamSchema = Joi.number()
  .required()
  .external(workUnitIdExternal);
