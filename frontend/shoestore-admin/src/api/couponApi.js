import axiosClient from "./axiosClient";

const base = "/api/v1/admin/coupons";
const data = (r) => r.data.data;

export const listCoupons = (params) => axiosClient.get(base, { params }).then(data);
export const getCoupon = (id) => axiosClient.get(`${base}/${id}`).then(data);
export const createCoupon = (body) => axiosClient.post(base, body).then(data);
export const updateCoupon = (id, body) => axiosClient.put(`${base}/${id}`, body).then(data);
export const setCouponStatus = (id, status) =>
  axiosClient.patch(`${base}/${id}/status`, { status }).then(data);
export const deleteCoupon = (id) => axiosClient.delete(`${base}/${id}`).then((r) => r.data.message);