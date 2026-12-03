import axiosClient from "./axiosClient";

const base = "/api/v1/admin/orders";
const data = (r) => r.data.data;

export const listOrders = (params) => axiosClient.get(base, { params }).then(data);
export const setOrderStatus = (id, status) =>
  axiosClient.patch(`${base}/${id}/status`, { status }).then(data);