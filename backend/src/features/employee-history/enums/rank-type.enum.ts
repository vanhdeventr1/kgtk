enum RankType {
  // PNS
  JURU_MUDA_IA = 0,
  JURU_MUDA_TK_I_IB = 1,
  JURU_IC = 2,
  JURU_TK_I_ID = 3,
  PENGATUR_MUDA_IIA = 4,
  PENGATUR_MUDA_TK_I_IIB = 5,
  PENGATUR_IIC = 6,
  PENGATUR_TK_I_IID = 7,
  PENATA_MUDA_IIIA = 8,
  PENATA_MUDA_TK_I_IIIB = 9,
  PENATA_IIIC = 10,
  PENATA_TK_I_IIID = 11,
  PEMBINA_IVA = 12,
  PEMBINA_TK_I_IVB = 13,
  PEMBINA_UTAMA_MUDA_IVC = 14,
  PEMBINA_UTAMA_MADYA_IVD = 15,
  PEMBINA_UTAMA_IVE = 16,
  // PPPK
  PPPK_I = 17,
  PPPK_II = 18,
  PPPK_III = 19,
  PPPK_IV = 20,
  PPPK_V = 21,
  PPPK_VI = 22,
  PPPK_VII = 23,
  PPPK_VIII = 24,
  PPPK_IX = 25,
  PPPK_X = 26,
  PPPK_XI = 27,
  PPPK_XII = 28,
  PPPK_XIII = 29,
  PPPK_XIV = 30,
  PPPK_XV = 31,
  PPPK_XVI = 32,
  PPPK_XVII = 33,
}

export const getRankTypeEnumLabel = (rankType: RankType) => {
  switch (rankType) {
    case RankType.JURU_MUDA_IA:
      return "Juru Muda (I/a)";
    case RankType.JURU_MUDA_TK_I_IB:
      return "Juru Muda Tk. I (I/b)";
    case RankType.JURU_IC:
      return "Juru (I/c)";
    case RankType.JURU_TK_I_ID:
      return "Juru Tk. I (I/d)";
    case RankType.PENGATUR_MUDA_IIA:
      return "Pengatur Muda (II/a)";
    case RankType.PENGATUR_MUDA_TK_I_IIB:
      return "Pengatur Muda Tk. I (II/b)";
    case RankType.PENGATUR_IIC:
      return "Pengatur (II/c)";
    case RankType.PENGATUR_TK_I_IID:
      return "Pengatur Tk. I (II/d)";
    case RankType.PENATA_MUDA_IIIA:
      return "Penata Muda (III/a)";
    case RankType.PENATA_MUDA_TK_I_IIIB:
      return "Penata Muda Tk. I (III/b)";
    case RankType.PENATA_IIIC:
      return "Penata (III/c)";
    case RankType.PENATA_TK_I_IIID:
      return "Penata Tk. I (III/d)";
    case RankType.PEMBINA_IVA:
      return "Pembina (IV/a)";
    case RankType.PEMBINA_TK_I_IVB:
      return "Pembina Tk. I (IV/b)";
    case RankType.PEMBINA_UTAMA_MUDA_IVC:
      return "Pembina Utama Muda (IV/c)";
    case RankType.PEMBINA_UTAMA_MADYA_IVD:
      return "Pembina Utama Madya (IV/d)";
    case RankType.PEMBINA_UTAMA_IVE:
      return "Pembina Utama (IV/e)";
    case RankType.PPPK_I:
      return "PPPK Golongan I";
    case RankType.PPPK_II:
      return "PPPK Golongan II";
    case RankType.PPPK_III:
      return "PPPK Golongan III";
    case RankType.PPPK_IV:
      return "PPPK Golongan IV";
    case RankType.PPPK_V:
      return "PPPK Golongan V";
    case RankType.PPPK_VI:
      return "PPPK Golongan VI";
    case RankType.PPPK_VII:
      return "PPPK Golongan VII";
    case RankType.PPPK_VIII:
      return "PPPK Golongan VIII";
    case RankType.PPPK_IX:
      return "PPPK Golongan IX";
    case RankType.PPPK_X:
      return "PPPK Golongan X";
    case RankType.PPPK_XI:
      return "PPPK Golongan XI";
    case RankType.PPPK_XII:
      return "PPPK Golongan XII";
    case RankType.PPPK_XIII:
      return "PPPK Golongan XIII";
    case RankType.PPPK_XIV:
      return "PPPK Golongan XIV";
    case RankType.PPPK_XV:
      return "PPPK Golongan XV";
    case RankType.PPPK_XVI:
      return "PPPK Golongan XVI";
    case RankType.PPPK_XVII:
      return "PPPK Golongan XVII";
    default:
      return "Unknown";
  }
};

export const getRankTypeEnums = () => {
  const result = [];

  for (const value of Object.values(RankType)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getRankTypeEnumLabel(value),
      });
    }
  }

  return result;
};

export default RankType;
