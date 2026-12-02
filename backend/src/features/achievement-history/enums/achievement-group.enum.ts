enum AchievementGroup {
  TANDA_KEHORMATAN = 0,
  SATYALANCANA_KARYA_SATYA = 1,
  PENGHARGAAN_PRESTASI_KINERJA = 2,
  PENGHARGAAN_INOVASI = 3,
  PENGHARGAAN_LOMBA_KOMPETISI = 4,
  PENGHARGAAN_LAINNYA = 5,
}

export const getAchievementGroupEnumLabel = (
  achievementGroup: AchievementGroup,
) => {
  switch (achievementGroup) {
    case AchievementGroup.TANDA_KEHORMATAN:
      return "Tanda Kehormatan";
    case AchievementGroup.SATYALANCANA_KARYA_SATYA:
      return "Satyalancana Karya Satya";
    case AchievementGroup.PENGHARGAAN_PRESTASI_KINERJA:
      return "Penghargaan Prestasi Kinerja";
    case AchievementGroup.PENGHARGAAN_INOVASI:
      return "Penghargaan Inovasi";
    case AchievementGroup.PENGHARGAAN_LOMBA_KOMPETISI:
      return "Penghargaan Lomba Kompetisi";
    case AchievementGroup.PENGHARGAAN_LAINNYA:
      return "Penghargaan Lainnya";
    default:
      return "Unknown";
  }
};

export const getAchievementGroupEnums = () => {
  const result = [];

  for (const value of Object.values(AchievementGroup)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getAchievementGroupEnumLabel(value),
      });
    }
  }

  return result;
};

export default AchievementGroup;
