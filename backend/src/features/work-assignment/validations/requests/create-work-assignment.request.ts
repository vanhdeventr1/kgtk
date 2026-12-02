import * as Joi from "joi";
import { getRoleInTeamTypeEnums } from "../../enums/role-in-team-type.enum";
import { getTeamScopeTypeEnums } from "../../enums/team-scope-type.enum";

const validTeamScopeType = getTeamScopeTypeEnums().map((value) => +value.id);
const validRoleInTeam = getRoleInTeamTypeEnums().map((value) => +value.id);

export const createWorkAssignmentSchema = Joi.object({
  work_assignment_name: Joi.string().trim().required(),
  team_scope_type: Joi.number()
    .valid(...validTeamScopeType)
    .required(),
  role_in_team: Joi.number()
    .valid(...validRoleInTeam)
    .required(),
  institution: Joi.string().optional().allow(null, ""),
  sk_number: Joi.string().trim().required(),
  sk_date: Joi.date().required(),
  url: Joi.string().required(),
  file_path: Joi.string().required(),
});
