import axios from 'axios';

export const API_BASE_URL = "https://dummyjson.com";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export default axiosInstance;
