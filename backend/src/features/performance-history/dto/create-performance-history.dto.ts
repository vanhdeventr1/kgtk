import FinalPerformanceRating from "../enums/final-performance-rating.enum";
import WorkBehaviorType from "../enums/work-behavior-type.enum";
import WorkResultRating from "../enums/work-result-rating.enum";
import RankType from "../../employee-history/enums/rank-type.enum";

export class PerformanceWorkResultItemDto {
  category: "UTAMA" | "TAMBAHAN";
  work_plan: string;
  individual_performance_indicator: string;
  target: string;
  perspective: string;
  realization_evidence: string;
  continuous_feedback: string;
}

export class PerformanceWorkBehaviorItemDto {
  behavior_type: WorkBehaviorType;
  leader_expectation: string;
  continuous_feedback: string;
}

export class CreatePerformanceHistoryDto {
  user_id: number;
  evaluation_year: number;
  period_start_date: string;
  period_end_date: string;
  agency_name?: string;

  employee_name?: string;
  employee_nip?: string;
  rank_type?: RankType;
  employee_position?: string;

  organization_performance_rating: FinalPerformanceRating;
  distribution_pattern?: string | null;
  work_result_items: PerformanceWorkResultItemDto[];
  work_result_rating: WorkResultRating;
  work_behavior_items: PerformanceWorkBehaviorItemDto[];
}
