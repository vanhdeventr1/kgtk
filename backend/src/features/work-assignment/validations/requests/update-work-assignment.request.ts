import * as Joi from "joi";
import { getRoleInTeamTypeEnums } from "../../enums/role-in-team-type.enum";
import { getTeamScopeTypeEnums } from "../../enums/team-scope-type.enum";

const validTeamScopeType = getTeamScopeTypeEnums().map((value) => +value.id);
const validRoleInTeam = getRoleInTeamTypeEnums().map((value) => +value.id);

export const updateWorkAssignmentSchema = Joi.object({
  work_assignment_name: Joi.string().trim().optional(),
  team_scope_type: Joi.number()
    .valid(...validTeamScopeType)
    .optional(),
  role_in_team: Joi.number()
    .valid(...validRoleInTeam)
    .optional(),
  institution: Joi.string().optional().allow(null, ""),
  sk_number: Joi.string().trim().optional(),
  sk_date: Joi.date().optional(),
  url: Joi.string().optional(),
  file_path: Joi.string().optional(),
}).min(1);
