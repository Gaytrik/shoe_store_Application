import axios from "axios";

const axiosClient = axios.create({
  //baseURL: import.meta.env.VITE_API_URL || "http://localhost:8081",
  baseURL: import.meta.env.VITE_API_URL || "https://shoe-store-application.onrender.com",
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosClient.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLogin = err.config?.url?.includes("/auth/admin/login");
    if (err.response?.status === 401 && !isLogin) {
      localStorage.removeItem("token");
      window.location.href = "/admin/login";
    }
    return Promise.reject(err);
  }
);

export const getErrorMessage = (err) =>
  err.response?.data?.message || "Something went wrong";

export default axiosClient;