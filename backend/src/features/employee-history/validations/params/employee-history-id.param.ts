import * as Joi from "joi";
import { EmployeeHistory } from "../../entities/employee-history.entity";

export const employeeHistoryIdExternal = async (value) => {
  const employeeHistory = await EmployeeHistory.findOne({
    where: { id: value },
  });

  if (!employeeHistory) {
    throw new Joi.ValidationError(
      "any.invalid-employee-history-id",
      [
        {
          message: "Employee history not found",
          path: ["id"],
          type: "any.invalid-employee-history-id",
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

  return employeeHistory;
};

export const employeeHistoryIdParamSchema = Joi.number()
  .required()
  .external(employeeHistoryIdExternal);
