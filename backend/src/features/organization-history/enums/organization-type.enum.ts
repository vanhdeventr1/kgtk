enum OrganizationType {
  ANGGOTA = 0,
  PENGURUS_INTI = 1,
  PENGURUS_BIDANG = 2,
}

export const getOrganizationTypeEnumLabel = (
  organizationType: OrganizationType,
) => {
  switch (organizationType) {
    case OrganizationType.ANGGOTA:
      return "Anggota";
    case OrganizationType.PENGURUS_INTI:
      return "Pengurus Inti";
    case OrganizationType.PENGURUS_BIDANG:
      return "Pengurus Bidang";
    default:
      return "Unknown";
  }
};

export const getOrganizationTypeEnums = () => {
  const result = [];

  for (const value of Object.values(OrganizationType)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getOrganizationTypeEnumLabel(value),
      });
    }
  }

  return result;
};

export default OrganizationType;
