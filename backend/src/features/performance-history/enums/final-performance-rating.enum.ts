enum FinalPerformanceRating {
  SANGAT_KURANG = "Sangat Kurang",
  KURANG = "Kurang",
  BUTUH_PERBAIKAN = "Butuh Perbaikan",
  BAIK = "Baik",
  ISTIMEWA = "Istimewa",
}

const ratingCodes: Record<FinalPerformanceRating, number> = {
  [FinalPerformanceRating.SANGAT_KURANG]: 0,
  [FinalPerformanceRating.KURANG]: 1,
  [FinalPerformanceRating.BUTUH_PERBAIKAN]: 2,
  [FinalPerformanceRating.BAIK]: 3,
  [FinalPerformanceRating.ISTIMEWA]: 4,
};

export const getFinalPerformanceRatingCode = (rating: FinalPerformanceRating) =>
  ratingCodes[rating];

export const getFinalPerformanceRatingLabel = (code: number) =>
  Object.entries(ratingCodes).find(([, value]) => value === Number(code))?.[0] ??
  "Unknown";

export const getFinalPerformanceRatingEnums = () =>
  Object.values(FinalPerformanceRating).map((name) => ({
    id: name,
    name,
  }));

export default FinalPerformanceRating;
