import * as Joi from "joi";
import { WorkUnit } from "src/features/work-unit/entities/work-unit.entity";

import { getEmploymentStatusEnums } from "../../enums/employment-status.enum";
import { getEmploymentTypeEnums } from "../../enums/employment-type.enum";
import { getGenderTypeEnums } from "../../enums/gender-type.enum";
import { getMartialStatusEnums } from "../../enums/martial-status.enum";
import { getRankTypeEnums } from "../../enums/rank-type.enum";

const validEmploymentStatus = getEmploymentStatusEnums().map(
  (value) => +value.id,
);
const validEmploymentType = getEmploymentTypeEnums().map((value) => +value.id);
const validGenderType = getGenderTypeEnums().map((value) => +value.id);
const validMartialStatus = getMartialStatusEnums().map((value) => +value.id);
const validRankType = getRankTypeEnums().map((value) => +value.id);

export const updateEmployeeHistorySchema = Joi.object({
  work_unit_id: Joi.number()
    .optional()
    .external(async (value) => {
      if (!value) return;

      const workUnit = await WorkUnit.findByPk(value);

      if (!workUnit) {
        throw new Joi.ValidationError(
          "any.invalid-work-unit-id",
          [
            {
              message: "Work unit not found",
              path: ["work_unit_id"],
              type: "any.invalid-work-unit-id",
              context: {
                key: "work_unit_id",
                label: "work_unit_id",
                value,
              },
            },
          ],
          value,
        );
      }
    }),
  nik: Joi.string().trim().optional(),
  nip: Joi.string().trim().optional(),
  name: Joi.string().optional(),
  gender: Joi.number()
    .valid(...validGenderType)
    .optional(),
  birth_date: Joi.date().optional().allow(null, ""),
  birth_place: Joi.string().optional().allow(null, ""),
  religion: Joi.string().optional().allow(null, ""),
  marital_status: Joi.number()
    .valid(...validMartialStatus)
    .optional()
    .allow(null, ""),
  rank_type: Joi.number().valid(...validRankType).optional(),
  city: Joi.string().optional().allow(null, ""),
  province: Joi.string().optional().allow(null, ""),
  subdistrict: Joi.string().optional().allow(null, ""),
  address: Joi.string().optional().allow(null, ""),
  postal_code: Joi.string().optional().allow(null, ""),
  employment_type: Joi.number()
    .valid(...validEmploymentType)
    .optional(),
  employment_status: Joi.number()
    .valid(...validEmploymentStatus)
    .optional(),
}).min(1);
