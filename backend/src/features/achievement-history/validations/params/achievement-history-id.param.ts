import * as Joi from "joi";
import { AchievementHistory } from "../../entities/achievement-history.entity";

export const achievementHistoryIdExternal = async (value) => {
  const achievementHistory = await AchievementHistory.findOne({
    where: { id: value },
  });

  if (!achievementHistory) {
    throw new Joi.ValidationError(
      "any.invalid-achievement-history-id",
      [
        {
          message: "Achievement history not found",
          path: ["id"],
          type: "any.invalid-achievement-history-id",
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

  return achievementHistory;
};

export const achievementHistoryIdParamSchema = Joi.number()
  .required()
  .external(achievementHistoryIdExternal);
