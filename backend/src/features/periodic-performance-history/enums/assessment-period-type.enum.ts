enum AssessmentPeriodType {
  TRIWULAN_I = 0,
  TRIWULAN_II = 1,
  TRIWULAN_III = 2,
  TRIWULAN_IV = 3,
  SEMESTER_I = 4,
  SEMESTER_II = 5,
}

export const getAssessmentPeriodTypeEnumLabel = (
  assessmentPeriodType: AssessmentPeriodType,
) => {
  switch (assessmentPeriodType) {
    case AssessmentPeriodType.TRIWULAN_I:
      return "Triwulan I";
    case AssessmentPeriodType.TRIWULAN_II:
      return "Triwulan II";
    case AssessmentPeriodType.TRIWULAN_III:
      return "Triwulan III";
    case AssessmentPeriodType.TRIWULAN_IV:
      return "Triwulan IV";
    case AssessmentPeriodType.SEMESTER_I:
      return "Semester I";
    case AssessmentPeriodType.SEMESTER_II:
      return "Semester II";
    default:
      return "Unknown";
  }
};

export const getAssessmentPeriodTypeEnums = () =>
  Object.values(AssessmentPeriodType)
    .filter((value): value is number => typeof value === "number")
    .map((id) => ({ id, name: getAssessmentPeriodTypeEnumLabel(id) }));

export default AssessmentPeriodType;
