import axios from "axios";
import { API_URL, TOKEN_CYBERSOFT } from "../constants/appConstants";

const locationsUrl = `${API_URL}/vi-tri`;

const getAccessToken = () => {
  const token = localStorage.getItem("accessToken");

  if (token) return token;

  try {
    const userLogin = JSON.parse(localStorage.getItem("userLogin") || "null");

    return userLogin?.accessToken || null;
  } catch {
    return null;
  }
};

const getHeaders = (requireUserToken = false) => {
  const headers = {
    Accept: "application/json",
    tokenCybersoft: TOKEN_CYBERSOFT,
  };

  if (requireUserToken) {
    const accessToken = getAccessToken();

    if (!accessToken) {
      throw new Error(
        "Bạn chưa đăng nhập hoặc token đã hết hạn. Vui lòng đăng nhập lại.",
      );
    }

    headers.token = accessToken;
  }

  return headers;
};

export const locationAPI = {
  getAll: () =>
    axios.get(locationsUrl, {
      headers: getHeaders(),
    }),

  getPaged: (params) =>
    axios.get(`${locationsUrl}/phan-trang-tim-kiem`, {
      params,
      headers: getHeaders(),
    }),

  getById: (id) =>
    axios.get(`${locationsUrl}/${id}`, {
      headers: getHeaders(),
    }),

  create: (payload) =>
    axios.post(locationsUrl, payload, {
      headers: getHeaders(true),
    }),

  update: (id, payload) =>
    axios.put(`${locationsUrl}/${id}`, payload, {
      headers: getHeaders(true),
    }),

  remove: (id) =>
    axios.delete(`${locationsUrl}/${id}`, {
      headers: getHeaders(true),
    }),

  uploadImage: (maViTri, file) => {
    const formData = new FormData();
    formData.append("formFile", file);

    return axios.post(`${locationsUrl}/upload-hinh-vitri`, formData, {
      params: { maViTri },
      headers: getHeaders(true),
    });
  },
};

export const unwrapLocationResponse = (response) =>
  response?.data?.content ?? response?.data;

export const getLocationList = (response) => {
  const content = unwrapLocationResponse(response);

  if (Array.isArray(content)) return content;
  if (Array.isArray(content?.data)) return content.data;
  if (Array.isArray(content?.items)) return content.items;
  if (Array.isArray(content?.locations)) return content.locations;

  return [];
};

export const getLocationTotal = (response, fallback = 0) => {
  const content = unwrapLocationResponse(response);

  return Number(
    content?.totalRow ?? content?.totalRows ?? content?.total ?? fallback,
  );
};

export const getLocationError = (error) => {
  const data = error?.response?.data;

  return (
    data?.content ||
    data?.message ||
    error?.message ||
    "Không thể thực hiện thao tác với địa điểm."
  );
};
