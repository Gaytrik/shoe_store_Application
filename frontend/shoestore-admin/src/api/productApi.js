import axiosClient from "./axiosClient";

const base = "/api/v1/admin/products";
const data = (r) => r.data.data;

export const listProducts = (params) => axiosClient.get(base, { params }).then(data);
export const getProduct = (id) => axiosClient.get(`${base}/${id}`).then(data);
export const createProduct = (body) => axiosClient.post(base, body).then(data);
export const updateProduct = (id, body) => axiosClient.put(`${base}/${id}`, body).then(data);
export const deleteProduct = (id) => axiosClient.delete(`${base}/${id}`);
export const setProductStatus = (id, status) =>
  axiosClient.patch(`${base}/${id}/status`, { status }).then(data);

// images
export const uploadImage = (id, { file, angle, altText }) => {
  const form = new FormData();
  form.append("file", file);
  if (angle) form.append("angle", angle);
  if (altText) form.append("altText", altText);
  return axiosClient.post(`${base}/${id}/images`, form).then(data);
};
export const deleteImage = (id, imageId) =>
  axiosClient.delete(`${base}/${id}/images/${imageId}`).then(data);
export const setPrimaryImage = (id, imageId) =>
  axiosClient.patch(`${base}/${id}/images/${imageId}/primary`).then(data);
export const reorderImages = (id, imageIds) =>
  axiosClient.patch(`${base}/${id}/images/reorder`, { imageIds }).then(data);

export const addVariant = (id, body) =>
  axiosClient.post(`${base}/${id}/variants`, body).then(data);
export const updateVariantStock = (id, variantId, stock) =>
  axiosClient.patch(`${base}/${id}/variants/${variantId}/stock`, { stock }).then(data);
export const deleteVariant = (id, variantId) =>
  axiosClient.delete(`${base}/${id}/variants/${variantId}`).then(data);
export const toggleVariantStatus = (id, v) =>
  axiosClient
    .put(`${base}/${id}/variants/${v.id}`, {
      sku: v.sku, color: v.color, size: v.size, stock: v.stock,
      status: v.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
    })
    .then(data);

    export const listLowStock = (params) =>
  axiosClient.get(`${base}/low-stock`, { params }).then(data);