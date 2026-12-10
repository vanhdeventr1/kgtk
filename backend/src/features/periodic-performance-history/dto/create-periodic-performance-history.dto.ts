import FinalPerformanceRating from "src/features/performance-history/enums/final-performance-rating.enum";
import WorkBehaviorType from "src/features/performance-history/enums/work-behavior-type.enum";
import WorkResultRating from "src/features/performance-history/enums/work-result-rating.enum";
import RankType from "src/features/employee-history/enums/rank-type.enum";

export class PeriodicWorkResultItemDto {
  category: "UTAMA" | "TAMBAHAN";
  work_plan: string;
  individual_performance_indicator: string;
  target: string;
  perspective: string;
  realization_evidence: string;
  continuous_feedback: string;
}

export class PeriodicWorkBehaviorItemDto {
  behavior_type: WorkBehaviorType;
  leader_expectation: string;
  continuous_feedback: string;
}

export class CreatePeriodicPerformanceHistoryDto {
  user_id: number;
  assessment_year: number;
  assessment_period_type: number;
  period_start_date: string;
  period_end_date: string;
  agency_name?: string;
  employee_name?: string;
  employee_nip?: string;
  rank_type?: RankType;
  employee_position?: string;

  organization_performance_rating: FinalPerformanceRating;
  distribution_pattern?: string | null;
  work_result_items: PeriodicWorkResultItemDto[];
  work_result_rating: WorkResultRating;
  work_behavior_items: PeriodicWorkBehaviorItemDto[];
}
