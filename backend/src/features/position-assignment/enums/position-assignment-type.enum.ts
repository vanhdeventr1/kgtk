enum PositionAssignmentType {
  JABATAN_PIMPINAN_TINGGI = 0,
  JABATAN_ADMINISTRASI = 1,
  JABATAN_FUNGSI = 2,
}

export const getPositionAssignmentTypeEnumLabel = (
  positionAssignmentType: PositionAssignmentType,
) => {
  switch (positionAssignmentType) {
    case PositionAssignmentType.JABATAN_PIMPINAN_TINGGI:
      return "Jabatan Pimpinan Tinggi";
    case PositionAssignmentType.JABATAN_ADMINISTRASI:
      return "Jabatan Administrasi";
    case PositionAssignmentType.JABATAN_FUNGSI:
      return "Jabatan Fungsi";
    default:
      return "Unknown";
  }
};

export const getPositionAssignmentTypeEnums = () => {
  const result = [];

  for (const value of Object.values(PositionAssignmentType)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getPositionAssignmentTypeEnumLabel(value),
      });
    }
  }

  return result;
};

export default PositionAssignmentType;
