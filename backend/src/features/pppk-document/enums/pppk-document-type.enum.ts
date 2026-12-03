enum PppkDocumentType {
  DAFTAR_RIWAYAT_HIDUP = 0,
  PERSETUJUAN_TEKNIS_NI_PPPK = 1,
  SK_CALON_PPPK = 2,
  SK_PPPK = 3,
  SURAT_PERNYATAAN_RENCANA_PENEMPATAN = 4,
  KONTRAK = 5,
}

export const getPppkDocumentTypeEnumLabel = (
  documentType: PppkDocumentType,
) => {
  switch (documentType) {
    case PppkDocumentType.DAFTAR_RIWAYAT_HIDUP:
      return "Daftar Riwayat Hidup";
    case PppkDocumentType.PERSETUJUAN_TEKNIS_NI_PPPK:
      return "Persetujuan Teknis NI PPPK";
    case PppkDocumentType.SK_CALON_PPPK:
      return "SK Calon PPPK";
    case PppkDocumentType.SK_PPPK:
      return "SK PPPK";
    case PppkDocumentType.SURAT_PERNYATAAN_RENCANA_PENEMPATAN:
      return "Surat Pernyataan Rencana Penempatan";
    case PppkDocumentType.KONTRAK:
      return "Kontrak";
    default:
      return "Unknown";
  }
};

export const getPppkDocumentTypeEnums = () => {
  const result = [];

  for (const value of Object.values(PppkDocumentType)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getPppkDocumentTypeEnumLabel(value),
      });
    }
  }

  return result;
};

export default PppkDocumentType;
