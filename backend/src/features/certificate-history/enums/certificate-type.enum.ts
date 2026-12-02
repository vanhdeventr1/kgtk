enum CertificateType {
  TRAINING = 0,
  PROFESSIONAL = 1,
  COMPETENCY = 2,
  ACADEMIC = 3,
}

export const getCertificateTypeEnumLabel = (
  certificateType: CertificateType,
) => {
  switch (certificateType) {
    case CertificateType.TRAINING:
      return "Training";
    case CertificateType.PROFESSIONAL:
      return "Professional";
    case CertificateType.COMPETENCY:
      return "Competency";
    case CertificateType.ACADEMIC:
      return "Academic";
    default:
      return "Unknown";
  }
};

export const getCertificateTypeEnums = () => {
  const result = [];

  for (const value of Object.values(CertificateType)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getCertificateTypeEnumLabel(value),
      });
    }
  }

  return result;
};

export default CertificateType;