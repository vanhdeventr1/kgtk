import api from "./axios";

export const getPendingApprovals = () => api.get("/approvals/pending");
export const approveSubmission = (id: number, note = "") =>
  api.put(`/approvals/${id}/approve`, { note });
export const rejectSubmission = (id: number, note: string) =>
  api.put(`/approvals/${id}/reject`, { note });
export const requestSubmissionRevision = (id: number, note: string) =>
  api.put(`/approvals/${id}/revision`, { note });
