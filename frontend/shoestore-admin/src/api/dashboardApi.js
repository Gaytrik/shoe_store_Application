import axiosClient from "./axiosClient";

export const getStats = () =>
  axiosClient.get("/api/v1/admin/dashboard/stats").then((r) => r.data.data);