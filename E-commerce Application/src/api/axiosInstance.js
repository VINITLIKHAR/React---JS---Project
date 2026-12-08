import axios from "axios";
import { TOKEN_KEY } from "../utils/constants";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost/vinit/ghanshyammurtibhandar/api";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export default axiosInstance;