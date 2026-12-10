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
const requiredText = Joi.string().trim().required();

const workResultItem = Joi.object({
  category: Joi.string().valid("UTAMA", "TAMBAHAN").required(),
  work_plan: requiredText,
  individual_performance_indicator: requiredText,
  target: requiredText,
  perspective: requiredText,
  realization_evidence: requiredText,
  continuous_feedback: requiredText,
});
const workBehaviorItem = Joi.object({
  behavior_type: Joi.string().valid(...behaviorTypes).required(),
  leader_expectation: requiredText,
  continuous_feedback: requiredText,
});

export const createPeriodicPerformanceHistorySchema = Joi.object({
  user_id: Joi.number().integer().required(),
  assessment_year: Joi.number().integer().min(1900).max(2100).required(),
  assessment_period_type: Joi.number().valid(...validPeriods).required(),
  period_start_date: Joi.date().iso().required(),
  period_end_date: Joi.date()
    .iso()
    .min(Joi.ref("period_start_date"))
    .required(),
  // Derived from the selected employee's work unit, rank, and approved position.
  agency_name: Joi.string().trim().optional(),
  employee_name: Joi.string().trim().optional(),
  employee_nip: Joi.string().trim().optional(),
  rank_type: Joi.number().valid(...rankTypes).optional(),
  employee_position: Joi.string().trim().optional(),

  organization_performance_rating: Joi.string()
    .valid(...finalRatings)
    .required(),
  distribution_pattern: Joi.string().allow(null, "").optional(),
  work_result_items: Joi.array().items(workResultItem).min(1).required(),
  work_result_rating: Joi.string().valid(...workResultRatings).required(),
  work_behavior_items: Joi.array()
    .items(workBehaviorItem)
    .length(6)
    .unique("behavior_type")
    .required(),
}).custom((value, helpers) => {
  if (
    new Date(value.period_start_date).getUTCFullYear() !==
      value.assessment_year ||
    new Date(value.period_end_date).getUTCFullYear() !== value.assessment_year
  ) {
    return helpers.error("any.invalid");
  }
  return value;
});
