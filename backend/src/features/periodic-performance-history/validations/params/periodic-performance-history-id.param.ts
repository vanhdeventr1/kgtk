import * as Joi from "joi";
import { PeriodicPerformanceHistory } from "../../entities/periodic-performance-history.entity";

export const periodicPerformanceHistoryIdExternal = async (value) => {
  const periodicPerformanceHistory = await PeriodicPerformanceHistory.findOne({
    where: { id: value },
  });

  if (!periodicPerformanceHistory) {
    throw new Joi.ValidationError(
      "any.invalid-periodic-performance-history-id",
      [
        {
          message: "Periodic performance history not found",
          path: ["id"],
          type: "any.invalid-periodic-performance-history-id",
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

  return periodicPerformanceHistory;
};

export const periodicPerformanceHistoryIdParamSchema = Joi.number()
  .required()
  .external(periodicPerformanceHistoryIdExternal);
