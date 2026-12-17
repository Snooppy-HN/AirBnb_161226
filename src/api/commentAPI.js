import axios from "axios";
import { API_URL, TOKEN_CYBERSOFT } from "../constants/appConstants";

const commentsUrl = `${API_URL}/binh-luan`;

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

const getHeaders = (needUserToken = false) => {
  const headers = {
    Accept: "application/json",
    tokenCybersoft: TOKEN_CYBERSOFT,
  };

  if (needUserToken) {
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

export const commentAPI = {
  getAll: () =>
    axios.get(commentsUrl, {
      headers: getHeaders(),
    }),

  getByRoom: (roomId) =>
    axios.get(`${commentsUrl}/lay-binh-luan-theo-phong/${roomId}`, {
      headers: getHeaders(),
    }),

  create: (data) =>
    axios.post(commentsUrl, data, {
      headers: getHeaders(true),
    }),

  update: (id, data) =>
    axios.put(`${commentsUrl}/${id}`, data, {
      headers: getHeaders(true),
    }),

  remove: (id) =>
    axios.delete(`${commentsUrl}/${id}`, {
      headers: getHeaders(true),
    }),
};

export const getCommentList = (response) => {
  const content = response?.data?.content ?? response?.data;

  if (Array.isArray(content)) return content;
  if (Array.isArray(content?.data)) return content.data;
  if (Array.isArray(content?.items)) return content.items;
  if (Array.isArray(content?.comments)) return content.comments;

  return [];
};

export const getCommentError = (error) =>
  error?.response?.data?.content ||
  error?.response?.data?.message ||
  error?.message ||
  "Không thể thực hiện thao tác với bình luận.";
