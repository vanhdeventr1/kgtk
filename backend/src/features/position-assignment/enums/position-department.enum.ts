enum PositionType {
  PELAKSANA_TUGAS = 0,
  PELAKSANA_HARIAN = 1,
  PENJABAT = 2,
  TUGAS_TAMBAHAN = 3,
  DEFINITIF = 4,
}

export const getPositionTypeEnumLabel = (positionType: PositionType) => {
  switch (positionType) {
    case PositionType.PELAKSANA_TUGAS:
      return "Pelaksana Tugas";
    case PositionType.PELAKSANA_HARIAN:
      return "Pelaksana Harian";
    case PositionType.PENJABAT:
      return "Penjabat";
    case PositionType.TUGAS_TAMBAHAN:
      return "Tugas Tambahan";
    case PositionType.DEFINITIF:
      return "Definitif";
    default:
      return "Unknown";
  }
};

export const getPositionTypeEnums = () => {
  const result = [];

  for (const value of Object.values(PositionType)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getPositionTypeEnumLabel(value),
      });
    }
  }

  return result;
};

export default PositionType;
