import * as Joi from "joi";
import { EducationHistory } from "../../entities/education-history.entity";

export const educationHistoryIdExternal = async (value) => {
  const educationHistory = await EducationHistory.findOne({
    where: { id: value },
  });

  if (!educationHistory) {
    throw new Joi.ValidationError(
      "any.invalid-education-history-id",
      [
        {
          message: "Education history not found",
          path: ["id"],
          type: "any.invalid-education-history-id",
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

  return educationHistory;
};

export const educationHistoryIdParamSchema = Joi.number()
  .required()
  .external(educationHistoryIdExternal);
