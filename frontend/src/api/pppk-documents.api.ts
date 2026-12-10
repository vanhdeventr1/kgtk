import api from "./axios";

export const getPppkDocuments = () => api.get("/pppk-documents");
export const getAllPppkArchivesForAdmin = () => api.get("/pppk-documents/admin");
export const uploadPppkDocumentFile = (file: File) => {
  const body = new FormData();
  body.append("file", file);
  return api.post("/pppk-documents/upload", body, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const createPppkDocument = (payload: Record<string, unknown>) =>
  api.post("/pppk-documents", payload);
export const updatePppkDocument = (id: number, payload: Record<string, unknown>) =>
  api.put(`/pppk-documents/${id}`, payload);
