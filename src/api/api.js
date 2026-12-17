import axios from "axios";

const API_URL = import.meta.env.VITE_SERVER_API || "http://api.ecopilot.test/v1";
const TOKEN_KEY = "ecopilot_access_token";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    Accept: "application/json",
  },
});

// Adjunta el token Bearer en cada petición si existe en sesión.
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Limpia el token si Laravel responde 401 (sesión inválida o vencida).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem(TOKEN_KEY);
    }
    return Promise.reject(error);
  }
);

export function getApiToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setApiToken(token) {
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

export function clearApiToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

// Convierte una ruta en URL completa (respeta URLs de Cloudinary o externas).
export function apiAssetUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;

  const baseRoot = API_URL.replace(/\/v1\/?$/, "");
  return `${baseRoot}/${path.replace(/^\/+/, "")}`;
}

export default api;