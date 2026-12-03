import * as Joi from "joi";
import { getRankTypeEnums } from "src/features/employee-history/enums/rank-type.enum";
import { getFinalPerformanceRatingEnums } from "src/features/performance-history/enums/final-performance-rating.enum";
import { getWorkBehaviorTypeEnums } from "src/features/performance-history/enums/work-behavior-type.enum";
import { getWorkResultRatingEnums } from "src/features/performance-history/enums/work-result-rating.enum";
import { getAssessmentPeriodTypeEnums } from "../../enums/assessment-period-type.enum";

const validPeriods = getAssessmentPeriodTypeEnums().map(({ id }) => id);
const finalRatings = getFinalPerformanceRatingEnums().map(({ id }) => id);
const behaviorTypes = getWorkBehaviorTypeEnums().map(({ id }) => id);
const workResultRatings = getWorkResultRatingEnums().map(({ id }) => id);
const rankTypes = getRankTypeEnums().map(({ id }) => id);
const optionalText = Joi.string().trim().optional();

const workResultItem = Joi.object({
  category: Joi.string().valid("UTAMA", "TAMBAHAN").required(),
  work_plan: Joi.string().trim().required(),
  individual_performance_indicator: Joi.string().trim().required(),
  target: Joi.string().trim().required(),
  perspective: Joi.string().trim().required(),
  realization_evidence: Joi.string().trim().required(),
  continuous_feedback: Joi.string().trim().required(),
});
const workBehaviorItem = Joi.object({
  behavior_type: Joi.string().valid(...behaviorTypes).required(),
  leader_expectation: Joi.string().trim().required(),
  continuous_feedback: Joi.string().trim().required(),
});

export const updatePeriodicPerformanceHistorySchema = Joi.object({
  assessment_year: Joi.number().integer().min(1900).max(2100).optional(),
  assessment_period_type: Joi.number().valid(...validPeriods).optional(),
  period_start_date: Joi.date().iso().optional(),
  period_end_date: Joi.date().iso().optional(),
  agency_name: optionalText,

  employee_name: optionalText,
  employee_nip: optionalText,
  rank_type: Joi.number().valid(...rankTypes).optional(),
  employee_position: optionalText,

  organization_performance_rating: Joi.string()
    .valid(...finalRatings)
    .optional(),
  distribution_pattern: Joi.string().allow(null, "").optional(),
  work_result_items: Joi.array().items(workResultItem).min(1).optional(),
  work_result_rating: Joi.string().valid(...workResultRatings).optional(),
  work_behavior_items: Joi.array()
    .items(workBehaviorItem)
    .length(6)
    .unique("behavior_type")
    .optional(),
}).min(1);
