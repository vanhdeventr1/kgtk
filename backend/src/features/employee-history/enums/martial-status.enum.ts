enum MartialStatusEnum {
  SINGLE = 0,
  MARRIED = 1,
  DIVORCED = 2,
  WIDOWED = 3,
}

export const getMartialStatusEnumLabel = (
  martialStatusEnum: MartialStatusEnum,
) => {
  switch (martialStatusEnum) {
    case MartialStatusEnum.SINGLE:
      return "Single";
    case MartialStatusEnum.MARRIED:
      return "Married";
    case MartialStatusEnum.DIVORCED:
      return "Divorced";
    case MartialStatusEnum.WIDOWED:
      return "Widowed";
    default:
      return "Unknown";
  }
};

export const getMartialStatusEnums = () => {
  const enums = Object.entries(MartialStatusEnum);
  const result = [];

  for (const [key, value] of enums) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getMartialStatusEnumLabel(+value),
      });
    }
  }
  return result;
};

export default MartialStatusEnum;
