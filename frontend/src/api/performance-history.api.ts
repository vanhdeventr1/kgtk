import api from "./axios";

export const getPerformanceHistories = () => api.get("/performance-histories");
export const createPerformanceHistory = (payload: Record<string, unknown>) =>
  api.post("/performance-histories", payload);
export const updatePerformanceHistory = (id: number, payload: Record<string, unknown>) =>
  api.put(`/performance-histories/${id}`, payload);
export const deletePerformanceHistory = (id: number) =>
  api.delete(`/performance-histories/${id}`);
