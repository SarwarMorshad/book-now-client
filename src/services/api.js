import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** The message to show a person when a request fails. */
export const errorText = (error) =>
  error?.response?.data?.message || "We could not reach the server. Check your connection and try again.";

export default api;
