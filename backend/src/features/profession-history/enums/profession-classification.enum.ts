enum ProfessionClassification {
  PENDIDIKAN = 0,
  KESEHATAN = 1,
  TEKNIK = 2,
  EKONOMI_DAN_KEUANGAN = 3,
  HUKUM = 4,
  SOSIAL_DAN_HUMANIORA = 5,
  PERTANIAN_DAN_PETERNAKAN = 6,
  LAINNYA = 7,
}

export const getProfessionClassificationEnumLabel = (
  professionClassification: ProfessionClassification,
) => {
  switch (professionClassification) {
    case ProfessionClassification.PENDIDIKAN:
      return "Pendidikan";
    case ProfessionClassification.KESEHATAN:
      return "Kesehatan";
    case ProfessionClassification.TEKNIK:
      return "Teknik";
    case ProfessionClassification.EKONOMI_DAN_KEUANGAN:
      return "Ekonomi dan Keuangan";
    case ProfessionClassification.HUKUM:
      return "Hukum";
    case ProfessionClassification.SOSIAL_DAN_HUMANIORA:
      return "Sosial dan Humaniora";
    case ProfessionClassification.PERTANIAN_DAN_PETERNAKAN:
      return "Pertanian dan Peternakan";
    case ProfessionClassification.LAINNYA:
      return "Lainnya";
    default:
      return "Unknown";
  }
};

export const getProfessionClassificationEnums = () => {
  const result = [];

  for (const value of Object.values(ProfessionClassification)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getProfessionClassificationEnumLabel(value),
      });
    }
  }

  return result;
};

export default ProfessionClassification;
