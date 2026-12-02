import * as Joi from "joi";
import { CertificateHistory } from "../../entities/certificate-history.entity";

export const certificateHistoryIdExternal = async (value) => {
  const certificateHistory = await CertificateHistory.findOne({
    where: { id: value },
  });

  if (!certificateHistory) {
    throw new Joi.ValidationError(
      "any.invalid-certificate-history-id",
      [
        {
          message: "Certificate history not found",
          path: ["id"],
          type: "any.invalid-certificate-history-id",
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

  return certificateHistory;
};

export const certificateHistoryIdParamSchema = Joi.number()
  .required()
  .external(certificateHistoryIdExternal);
