import * as Joi from "joi";
import { getAchievementGroupEnums } from "../../enums/achievement-group.enum";
import { getAchievementLevelEnums } from "../../enums/achievement-level.enum";
import { getAchievementTypeEnums } from "../../enums/achievement-type.enum";

const validLevel = getAchievementLevelEnums().map((value) => +value.id);
const validGroup = getAchievementGroupEnums().map((value) => +value.id);
const validType = getAchievementTypeEnums().map((value) => +value.id);

export const createAchievementHistorySchema = Joi.object({
  award_name: Joi.string().trim().required(),
  achievement_level: Joi.number()
    .valid(...validLevel)
    .required(),
  achievement_group: Joi.number()
    .valid(...validGroup)
    .required(),
  achievement_type: Joi.number()
    .valid(...validType)
    .required(),
  provider_institution: Joi.string().trim().required(),
  number_sk: Joi.string().trim().required(),
  year_acquired: Joi.number()
    .integer()
    .min(1900)
    .max(new Date().getFullYear())
    .required(),
  url: Joi.string().required(),
  file_path: Joi.string().required(),
});
