import axios from "axios";

const pageHost = window.location.hostname;
const apiHost = pageHost === "localhost" ? "127.0.0.1" : pageHost;
const formattedApiHost = apiHost.includes(":") ? `[${apiHost}]` : apiHost;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || `http://${formattedApiHost}:3000/api/v1`,
  timeout: 10000,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem("user");
      localStorage.removeItem("user_role");
      localStorage.removeItem("access_token");
    }

    return Promise.reject(error);
  },
);

export default api;
