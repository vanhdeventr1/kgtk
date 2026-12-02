enum EmploymentStatus {
  ACTIVE = 0,
  RETIRED = 1,
  RESIGNED = 2,
  TERMINATED = 3,
  ON_LEAVE = 4,
}

export const getEmploymentStatusEnumLabel = (
  employmentStatusEnum: EmploymentStatus,
) => {
  switch (employmentStatusEnum) {
    case EmploymentStatus.ACTIVE:
      return "Active";
    case EmploymentStatus.RETIRED:
      return "Retired";
    case EmploymentStatus.RESIGNED:
      return "Resigned";
    case EmploymentStatus.TERMINATED:
      return "Terminated";
    case EmploymentStatus.ON_LEAVE:
      return "On Leave";
    default:
      return "Unknown";
  }
};

export const getEmploymentStatusEnums = () => {
  const enums = Object.entries(EmploymentStatus);
  const result = [];

  for (const [key, value] of enums) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getEmploymentStatusEnumLabel(+value),
      });
    }
  }
  return result;
};

export default EmploymentStatus;
