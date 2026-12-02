import * as Joi from "joi";
import { getAchievementGroupEnums } from "../../enums/achievement-group.enum";
import { getAchievementLevelEnums } from "../../enums/achievement-level.enum";
import { getAchievementTypeEnums } from "../../enums/achievement-type.enum";

const validLevel = getAchievementLevelEnums().map((value) => +value.id);
const validGroup = getAchievementGroupEnums().map((value) => +value.id);
const validType = getAchievementTypeEnums().map((value) => +value.id);

export const updateAchievementHistorySchema = Joi.object({
  award_name: Joi.string().trim().optional(),
  achievement_level: Joi.number()
    .valid(...validLevel)
    .optional(),
  achievement_group: Joi.number()
    .valid(...validGroup)
    .optional(),
  achievement_type: Joi.number()
    .valid(...validType)
    .optional(),
  provider_institution: Joi.string().trim().optional(),
  number_sk: Joi.string().trim().optional(),
  year_acquired: Joi.number()
    .integer()
    .min(1900)
    .max(new Date().getFullYear())
    .optional(),
  url: Joi.string().optional(),
  file_path: Joi.string().optional(),
}).min(1);
