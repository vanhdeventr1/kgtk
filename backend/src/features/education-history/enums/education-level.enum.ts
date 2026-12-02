enum EducationLevel {
  NO_EDUCATION = 0,
  SD = 1,
  SMP = 2,
  SMA = 3,
  SMK = 4,
  D1 = 5,
  D2 = 6,
  D3 = 7,
  D4 = 8,
  S1 = 9,
  S2 = 10,
  S3 = 11,
  PROFESSION = 12,
}

export const getEducationLevelEnumLabel = (educationLevel: EducationLevel) => {
  switch (educationLevel) {
    case EducationLevel.NO_EDUCATION:
      return "No Education";
    case EducationLevel.SD:
      return "SD";
    case EducationLevel.SMP:
      return "SMP";
    case EducationLevel.SMA:
      return "SMA";
    case EducationLevel.SMK:
      return "SMK";
    case EducationLevel.D1:
      return "D1";
    case EducationLevel.D2:
      return "D2";
    case EducationLevel.D3:
      return "D3";
    case EducationLevel.D4:
      return "D4";
    case EducationLevel.S1:
      return "S1";
    case EducationLevel.S2:
      return "S2";
    case EducationLevel.S3:
      return "S3";
    case EducationLevel.PROFESSION:
      return "Profession";
    default:
      return "Unknown";
  }
};

export const getEducationLevelEnums = () => {
  const result = [];

  for (const value of Object.values(EducationLevel)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getEducationLevelEnumLabel(value),
      });
    }
  }

  return result;
};

export default EducationLevel;
