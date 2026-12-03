enum WorkResultRating {
  DI_BAWAH_EKSPEKTASI = "Di Bawah Ekspektasi",
  SESUAI_EKSPEKTASI = "Sesuai Ekspektasi",
  DI_ATAS_EKSPEKTASI = "Di Atas Ekspektasi",
}

const ratingCodes: Record<WorkResultRating, number> = {
  [WorkResultRating.DI_BAWAH_EKSPEKTASI]: 0,
  [WorkResultRating.SESUAI_EKSPEKTASI]: 1,
  [WorkResultRating.DI_ATAS_EKSPEKTASI]: 2,
};

export const getWorkResultRatingCode = (rating: WorkResultRating) =>
  ratingCodes[rating];

export const getWorkResultRatingLabel = (code: number) =>
  Object.entries(ratingCodes).find(([, value]) => value === Number(code))?.[0] ??
  "Unknown";

export const getWorkResultRatingEnums = () =>
  Object.values(WorkResultRating).map((name) => ({
    id: name,
    name,
  }));

export default WorkResultRating;
