import axios from "axios";

const LOGIN = "/auth/register-or-login";
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Set by AuthProvider. Gets a new session when the server no longer accepts ours.
let renewSession;
export const onSessionEnd = (renew) => {
  renewSession = renew;
};

api.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error;
  if (response?.status !== 401 || !renewSession || config.renewed || config.url === LOGIN) throw error;
  await renewSession().catch(() => {
    throw error;
  });
  return api({ ...config, renewed: true });
});

/** Swaps the proof of who someone is for a session. */
export const startSession = async (proof) => (await api.post(LOGIN, proof)).data;

/** Ends the session on the server too, so a copy of it stops working. It must never keep someone from leaving. */
export const endSession = (token) =>
  api.post("/auth/logout", null, { headers: { Authorization: `Bearer ${token}` }, renewed: true }).catch(() => {});

/** The message to show a person when a request fails. */
export const errorText = (error) =>
  error?.response?.data?.message || "We could not reach the server. Check your connection and try again.";

export default api;
