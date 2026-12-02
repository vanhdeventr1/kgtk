enum EmploymentTypeEnum {
  CPNS = 0,
  PNS = 1,
  PPPK = 2,
}

export const getEmploymentTypeEnumLabel = (
  employmentTypeEnum: EmploymentTypeEnum,
) => {
  switch (employmentTypeEnum) {
    case EmploymentTypeEnum.CPNS:
      return "CPNS";
    case EmploymentTypeEnum.PNS:
      return "PNS";
    case EmploymentTypeEnum.PPPK:
      return "PPPK";
    default:
      return "Unknown";
  }
};

export const getEmploymentTypeEnums = () => {
  const enums = Object.entries(EmploymentTypeEnum);
  const result = [];

  for (const [key, value] of enums) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getEmploymentTypeEnumLabel(+value),
      });
    }
  }
  return result;
};

export default EmploymentTypeEnum;
