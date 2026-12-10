import api from "./axios";

export const getWorkUnits = (params?: Record<string, unknown>) =>
  api.get("/work-units", { params });

export const createWorkUnit = (payload: {
  unit_code: string;
  unit_name: string;
  description?: string;
  is_active: boolean;
}) => api.post("/work-units", payload);

export const updateWorkUnit = (
  id: number,
  payload: {
    unit_code: string;
    unit_name: string;
    description?: string;
    is_active: boolean;
  },
) => api.put(`/work-units/${id}`, payload);

export const deleteWorkUnit = (id: number) => api.delete(`/work-units/${id}`);
