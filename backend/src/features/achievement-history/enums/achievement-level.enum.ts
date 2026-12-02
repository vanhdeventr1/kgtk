enum AchievementLevel {
  INSTANSI = 0,
  KABUPATEN_KOTA = 1,
  PROVINSI = 2,
  NASIONAL = 3,
  INTERNASIONAL = 4,
}

export const getAchievementLevelEnumLabel = (
  achievementLevel: AchievementLevel,
) => {
  switch (achievementLevel) {
    case AchievementLevel.INSTANSI:
      return "Instansi";
    case AchievementLevel.KABUPATEN_KOTA:
      return "Kabupaten/Kota";
    case AchievementLevel.PROVINSI:
      return "Provinsi";
    case AchievementLevel.NASIONAL:
      return "Nasional";
    case AchievementLevel.INTERNASIONAL:
      return "Internasional";
    default:
      return "Unknown";
  }
};

export const getAchievementLevelEnums = () => {
  const result = [];

  for (const value of Object.values(AchievementLevel)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getAchievementLevelEnumLabel(value),
      });
    }
  }

  return result;
};

export default AchievementLevel;
