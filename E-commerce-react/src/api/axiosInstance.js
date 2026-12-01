import axios from "axios";

export const API_BASE_URL = "https://dummyjson.com";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Before every request: add the login token (if the user is logged in)
axiosInstance.interceptors.request.use((config) => {
  try {
    const token = JSON.parse(localStorage.getItem("shopzy_session"))?.accessToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {
    // broken localStorage data: just continue without a token
  }
  return config;
});

// After every response: if it failed, throw ONE clean error message
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || "Something went wrong";
    return Promise.reject(new Error(message));
  }
);

export default axiosInstance;