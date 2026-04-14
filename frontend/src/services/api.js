import axios from "axios";

export const API_BASE_URL = "https://khalidelectronics.co.ke/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => {
    if (response.data === undefined || response.data === null) {
      response.data = Array.isArray(response.data) ? [] : {};
    }
    return response;
  },
  (error) => {
    if (error.response) {
      const status = error.response.status;

      if (status === 401) {
      }
    }

    return Promise.reject(error);
  },
);

export default api;
