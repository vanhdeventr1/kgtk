import * as Joi from "joi";
import { PerformanceHistory } from "../../entities/performance-history.entity";

export const performanceHistoryIdExternal = async (value: number) => {
  const performanceHistory = await PerformanceHistory.findByPk(value);
  if (!performanceHistory) {
    throw new Joi.ValidationError("any.invalid-performance-history-id", [
      {
        message: "Performance history not found",
        path: ["id"],
        type: "any.invalid-performance-history-id",
        context: { key: "id", label: "id", value },
      },
    ], value);
  }
  return performanceHistory;
};

export const performanceHistoryIdParamSchema = Joi.number()
  .integer()
  .required()
  .external(performanceHistoryIdExternal);
