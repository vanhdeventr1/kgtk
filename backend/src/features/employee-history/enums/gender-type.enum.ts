enum GenderTypeEnum {
  OTHERS = 0,
  FEMALE = 1,
  MALE = 2,
}

export const getGenderTypeEnumLabel = (genderTypeEnum: GenderTypeEnum) => {
  switch (genderTypeEnum) {
    case GenderTypeEnum.OTHERS:
      return "Others";
    case GenderTypeEnum.FEMALE:
      return "Female";
    case GenderTypeEnum.MALE:
      return "Male";
    default:
      return "Unknown";
  }
};

export const getGenderTypeEnums = () => {
  const enums = Object.entries(GenderTypeEnum);
  const result = [];

  for (const [key, value] of enums) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getGenderTypeEnumLabel(+value),
      });
    }
  }
  return result;
};

export default GenderTypeEnum;
