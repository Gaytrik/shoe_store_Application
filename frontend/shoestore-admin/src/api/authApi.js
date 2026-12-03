import axiosClient from "./axiosClient";

export const adminLogin = (body) =>
  axiosClient.post("/api/v1/auth/admin/login", body).then((r) => r.data.data);