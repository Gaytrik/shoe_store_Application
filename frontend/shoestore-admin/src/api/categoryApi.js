import axiosClient from "./axiosClient";

const base = "/api/v1/admin/categories";

export const listCategories = (params) =>
  axiosClient.get(base, { params }).then((r) => r.data.data);
export const createCategory = (name) =>
  axiosClient.post(base, { name }).then((r) => r.data.data);
export const setCategoryStatus = (id, status) =>
  axiosClient.patch(`${base}/${id}/status`, { status }).then((r) => r.data.data);
export const deleteCategory = (id) => axiosClient.delete(`${base}/${id}`);
export const updateCategory = (id, name) =>
  axiosClient.put(`${base}/${id}`, { name }).then((r) => r.data.data);

