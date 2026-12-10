import api from "./axios";

export const getUsers = (params?: any) => {
  return api.get("/users", { params });
};

export const createUser = (payload: {
  email: string;
  name: string;
  username: string;
  password: string;
  is_active: boolean;
}) => {
  return api.post("/users", payload);
};

export const setUserActive = (id: number, is_active: boolean) =>
  api.put(`/users/${id}/status`, { is_active });

export const getAdminUserProfile = (id: number) =>
  api.get(`/users/${id}/profile`);

export const updateUser = (
  id: number,
  payload: {
    name: string;
    username: string;
    email: string;
  },
) => {
  return api.put(`/users/${id}`, payload);
};

export const updateCurrentUser = (payload: {
  name: string;
  username: string;
  email: string;
}) => {
  return api.put("/users", payload);
};

export const changePassword = (payload: {
  old_password: string;
  new_password: string;
  new_password_confirmation: string;
}) => {
  return api.put("/users/change-password", payload);
};

export const uploadProfilePhoto = (id: number, file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post(`/users/${id}/image`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const uploadCurrentUserProfilePhoto = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/users/image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const deleteUser = (id: number) => {
  return api.delete(`/users/${id}`);
};
