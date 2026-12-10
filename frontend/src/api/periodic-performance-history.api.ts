import api from "./axios";

export const getPeriodicPerformanceHistories = () =>
  api.get("/periodic-performance-histories");
export const createPeriodicPerformanceHistory = (payload: Record<string, unknown>) =>
  api.post("/periodic-performance-histories", payload);
export const updatePeriodicPerformanceHistory = (
  id: number,
  payload: Record<string, unknown>,
) => api.put(`/periodic-performance-histories/${id}`, payload);
export const deletePeriodicPerformanceHistory = (id: number) =>
  api.delete(`/periodic-performance-histories/${id}`);
