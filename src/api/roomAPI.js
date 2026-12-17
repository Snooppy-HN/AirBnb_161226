import axios from "axios";
import { API_URL, TOKEN_CYBERSOFT } from "../constants/appConstants";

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
    const token = getAccessToken();

    if (!token) {
      throw new Error(
        "Bạn chưa đăng nhập hoặc token đã hết hạn. Vui lòng đăng nhập lại.",
      );
    }

    headers.token = token;
  }

  return headers;
};

const roomsUrl = `${API_URL}/phong-thue`;

export const roomAPI = {
  getAll: () =>
    axios.get(roomsUrl, {
      headers: getHeaders(),
    }),

  getPaged: (params) =>
    axios.get(`${roomsUrl}/phan-trang-tim-kiem`, {
      params,
      headers: getHeaders(),
    }),

  getById: (id) =>
    axios.get(`${roomsUrl}/${id}`, {
      headers: getHeaders(),
    }),

  getByLocation: (maViTri) =>
    axios.get(`${roomsUrl}/lay-phong-theo-vi-tri`, {
      params: { maViTri },
      headers: getHeaders(),
    }),

  create: (payload) =>
    axios.post(roomsUrl, payload, {
      headers: getHeaders(true),
    }),

  update: (id, payload) =>
    axios.put(`${roomsUrl}/${id}`, payload, {
      headers: getHeaders(true),
    }),

  remove: (id) =>
    axios.delete(`${roomsUrl}/${id}`, {
      headers: getHeaders(true),
    }),

  uploadImage: (maPhong, file) => {
    const formData = new FormData();
    formData.append("formFile", file);

    return axios.post(`${roomsUrl}/upload-hinh-phong`, formData, {
      params: { maPhong },
      headers: getHeaders(true),
    });
  },
};

export const getRoomList = (response) => {
  const content = response?.data?.content ?? response?.data;

  if (Array.isArray(content)) return content;
  if (Array.isArray(content?.data)) return content.data;
  if (Array.isArray(content?.items)) return content.items;
  if (Array.isArray(content?.rooms)) return content.rooms;

  return [];
};

export const getRoomError = (error) =>
  error?.response?.data?.content ||
  error?.response?.data?.message ||
  error?.message ||
  "Không thể thực hiện thao tác với phòng.";
