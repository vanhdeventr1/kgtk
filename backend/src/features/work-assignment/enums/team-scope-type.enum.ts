enum TeamScopeType {
  INTERNAL_UNIT_KERJA = 0,
  LINTAS_UNIT_KERJA = 1,
  LINTAS_INSTANSI = 2,
}

export const getTeamScopeTypeEnumLabel = (teamScopeType: TeamScopeType) => {
  switch (teamScopeType) {
    case TeamScopeType.INTERNAL_UNIT_KERJA:
      return "Internal Unit Kerja";
    case TeamScopeType.LINTAS_UNIT_KERJA:
      return "Lintas Unit Kerja";
    case TeamScopeType.LINTAS_INSTANSI:
      return "Lintas Instansi";
    default:
      return "Unknown";
  }
};

export const getTeamScopeTypeEnums = () => {
  const result = [];

  for (const value of Object.values(TeamScopeType)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getTeamScopeTypeEnumLabel(value),
      });
    }
  }

  return result;
};

export default TeamScopeType;
