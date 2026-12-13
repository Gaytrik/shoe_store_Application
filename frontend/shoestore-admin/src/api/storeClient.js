import axios from "axios";

const storeClient = axios.create({
  //baseURL: import.meta.env.VITE_API_URL || "http://localhost:8081",
  baseURL: import.meta.env.VITE_API_URL || "https://shoe-store-application.onrender.com",
});

storeClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("userToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getStoreError = (err) =>
  err.response?.data?.message || "Something went wrong";

export default storeClient;