enum AchievementType {
  SATYALANCANA_KARYA_SATYA_10_TAHUN = 0,
  SATYALANCANA_KARYA_SATYA_20_TAHUN = 1,
  SATYALANCANA_KARYA_SATYA_30_TAHUN = 2,
  SATYALANCANA_PEMBANGUNAN = 3,
  SATYALANCANA_KEBAKTIAN_SOSIAL = 4,
  SATYALANCANA_WIRAKARYA = 5,
  BINTANG_JASA = 6,
  ASN_TELADAN = 7,
  ASN_BERPRESTASI = 8,
  ASN_INOVATIF = 9,
  ASN_INSPIRATIF = 10,
  JUARA_KOMPETISI_KEDINASAN = 11,
  PENGHARGAAN_PIMPINAN_INSTANSI = 12,
  LAINNYA = 13,
}

export const getAchievementTypeEnumLabel = (
  achievementType: AchievementType,
) => {
  switch (achievementType) {
    case AchievementType.SATYALANCANA_KARYA_SATYA_10_TAHUN:
      return "Satyalancana Karya Satya 10 Tahun";
    case AchievementType.SATYALANCANA_KARYA_SATYA_20_TAHUN:
      return "Satyalancana Karya Satya 20 Tahun";
    case AchievementType.SATYALANCANA_KARYA_SATYA_30_TAHUN:
      return "Satyalancana Karya Satya 30 Tahun";
    case AchievementType.SATYALANCANA_PEMBANGUNAN:
      return "Satyalancana Pembangunan";
    case AchievementType.SATYALANCANA_KEBAKTIAN_SOSIAL:
      return "Satyalancana Kebaktian Sosial";
    case AchievementType.SATYALANCANA_WIRAKARYA:
      return "Satyalancana Wirakarya";
    case AchievementType.BINTANG_JASA:
      return "Bintang Jasa";
    case AchievementType.ASN_TELADAN:
      return "ASN Teladan";
    case AchievementType.ASN_BERPRESTASI:
      return "ASN Berprestasi";
    case AchievementType.ASN_INOVATIF:
      return "ASN Inovatif";
    case AchievementType.ASN_INSPIRATIF:
      return "ASN Inspiratif";
    case AchievementType.JUARA_KOMPETISI_KEDINASAN:
      return "Juara Kompetisi Kedinasan";
    case AchievementType.PENGHARGAAN_PIMPINAN_INSTANSI:
      return "Penghargaan Pimpinan Instansi";
    case AchievementType.LAINNYA:
      return "Lainnya";
    default:
      return "Unknown";
  }
};

export const getAchievementTypeEnums = () => {
  const result = [];

  for (const value of Object.values(AchievementType)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getAchievementTypeEnumLabel(value),
      });
    }
  }

  return result;
};

export default AchievementType;
