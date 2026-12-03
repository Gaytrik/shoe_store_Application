import axiosClient from "./axiosClient";

const base = "/api/v1/admin/banners";
const data = (r) => r.data.data;

export const listBanners = () => axiosClient.get(base).then(data);
export const getBanner = (id) => axiosClient.get(`${base}/${id}`).then(data);

const toForm = ({ title, linkUrl, position, startDate, endDate, sortOrder, file }) => {
  const f = new FormData();
  f.append("title", title);
  if (linkUrl) f.append("linkUrl", linkUrl);
  f.append("position", position);
  f.append("startDate", startDate);
  f.append("endDate", endDate);
  f.append("sortOrder", sortOrder ?? 0);
  if (file) f.append("file", file);
  return f;
};

export const createBanner = (values) => axiosClient.post(base, toForm(values)).then(data);
export const updateBanner = (id, values) => axiosClient.put(`${base}/${id}`, toForm(values)).then(data);
export const setBannerStatus = (id, status) =>
  axiosClient.patch(`${base}/${id}/status`, null, { params: { status } }).then(data);
export const deleteBanner = (id) => axiosClient.delete(`${base}/${id}`);