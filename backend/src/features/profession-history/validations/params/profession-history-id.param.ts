import * as Joi from "joi";
import { ProfessionHistory } from "../../entities/profession-history.entity";

export const professionHistoryIdExternal = async (value) => {
  const professionHistory = await ProfessionHistory.findOne({
    where: { id: value },
  });

  if (!professionHistory) {
    throw new Joi.ValidationError(
      "any.invalid-profession-history-id",
      [
        {
          message: "Profession history not found",
          path: ["id"],
          type: "any.invalid-profession-history-id",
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

  return professionHistory;
};

export const professionHistoryIdParamSchema = Joi.number()
  .required()
  .external(professionHistoryIdExternal);
