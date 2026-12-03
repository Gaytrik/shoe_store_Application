import axiosClient from "./axiosClient";

export const listUsers = (params) =>
  axiosClient.get("/api/v1/admin/users", { params }).then((r) => r.data.data);