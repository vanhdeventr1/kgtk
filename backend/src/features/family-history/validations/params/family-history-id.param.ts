import * as Joi from "joi";
import { FamilyHistory } from "../../entities/family-history.entity";

export const familyHistoryIdExternal = async (value) => {
  const familyHistory = await FamilyHistory.findOne({
    where: { id: value },
  });

  if (!familyHistory) {
    throw new Joi.ValidationError(
      "any.invalid-family-history-id",
      [
        {
          message: "Family history not found",
          path: ["id"],
          type: "any.invalid-family-history-id",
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

  return familyHistory;
};

export const familyHistoryIdParamSchema = Joi.number()
  .required()
  .external(familyHistoryIdExternal);
