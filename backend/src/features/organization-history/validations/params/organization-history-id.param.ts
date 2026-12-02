import * as Joi from "joi";
import { OrganizationHistory } from "../../entities/organization-history.entity";

export const organizationHistoryIdExternal = async (value) => {
  const organizationHistory = await OrganizationHistory.findOne({
    where: { id: value },
  });

  if (!organizationHistory) {
    throw new Joi.ValidationError(
      "any.invalid-organization-history-id",
      [
        {
          message: "Organization history not found",
          path: ["id"],
          type: "any.invalid-organization-history-id",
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

  return organizationHistory;
};

export const organizationHistoryIdParamSchema = Joi.number()
  .required()
  .external(organizationHistoryIdExternal);
