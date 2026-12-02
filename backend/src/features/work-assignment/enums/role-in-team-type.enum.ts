enum RoleInTeamType {
  PENGARAH = 0,
  KETUA = 1,
  SEKRETARIS = 2,
  ANGGOTA = 3,
}

export const getRoleInTeamTypeEnumLabel = (roleInTeamType: RoleInTeamType) => {
  switch (roleInTeamType) {
    case RoleInTeamType.PENGARAH:
      return "Pengarah";
    case RoleInTeamType.KETUA:
      return "Ketua";
    case RoleInTeamType.SEKRETARIS:
      return "Sekretaris";
    case RoleInTeamType.ANGGOTA:
      return "Anggota";
    default:
      return "Unknown";
  }
};

export const getRoleInTeamTypeEnums = () => {
  const result = [];

  for (const value of Object.values(RoleInTeamType)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getRoleInTeamTypeEnumLabel(value),
      });
    }
  }

  return result;
};

export default RoleInTeamType;
