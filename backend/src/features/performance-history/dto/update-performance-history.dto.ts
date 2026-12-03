import FinalPerformanceRating from "../enums/final-performance-rating.enum";
import WorkResultRating from "../enums/work-result-rating.enum";
import RankType from "../../employee-history/enums/rank-type.enum";
import {
  PerformanceWorkBehaviorItemDto,
  PerformanceWorkResultItemDto,
} from "./create-performance-history.dto";

export class UpdatePerformanceHistoryDto {
  evaluation_year?: number;
  period_start_date?: string;
  period_end_date?: string;
  agency_name?: string;

  employee_name?: string;
  employee_nip?: string;
  rank_type?: RankType;
  employee_position?: string;

  organization_performance_rating?: FinalPerformanceRating;
  distribution_pattern?: string | null;
  work_result_items?: PerformanceWorkResultItemDto[];
  work_result_rating?: WorkResultRating;
  work_behavior_items?: PerformanceWorkBehaviorItemDto[];
}
