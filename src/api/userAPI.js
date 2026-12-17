import axios from "axios";
import { API_URL, TOKEN_CYBERSOFT } from "../constants/appConstants";

const usersUrl = `${API_URL}/users`;
const headers = {
  Accept: "application/json",
  tokenCybersoft: TOKEN_CYBERSOFT,
};

// Các hàm gọi API người dùng được tách riêng khỏi giao diện Admin.
export const userAPI = {
  getPaged: (params) =>
    axios.get(`${usersUrl}/phan-trang-tim-kiem`, { params, headers }),
  getAll: () => axios.get(usersUrl, { headers }),
  getById: (id) => axios.get(`${usersUrl}/${id}`, { headers }),
  getByName: (name) =>
    axios.get(`${usersUrl}/search/${encodeURIComponent(name)}`, { headers }),
  create: (payload) => axios.post(usersUrl, payload, { headers }),
  update: (id, payload) => axios.put(`${usersUrl}/${id}`, payload, { headers }),
  remove: (id) => axios.delete(usersUrl, { params: { id }, headers }),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append("formFile", file);
    return axios.post(`${usersUrl}/upload-avatar`, formData, {
      headers: { tokenCybersoft: TOKEN_CYBERSOFT },
    });
  },
};

export function unwrapResponse(response) {
  return response?.data?.content ?? response?.data;
}

export function getUserList(response) {
  const content = unwrapResponse(response);
  if (Array.isArray(content)) return content;
  if (Array.isArray(content?.data)) return content.data;
  if (Array.isArray(content?.items)) return content.items;
  if (Array.isArray(content?.users)) return content.users;
  return [];
}

export function getTotalRows(response, fallback = 0) {
  const content = unwrapResponse(response);
  return Number(
    content?.totalRow ?? content?.totalRows ?? content?.total ??
    response?.data?.totalRow ?? response?.data?.total ?? fallback,
  );
}

export function getErrorMessage(error) {
  const data = error?.response?.data;
  const message = data?.content ?? data?.message ?? error?.message;
  if (typeof message === "string") return message;
  if (message && typeof message === "object") return JSON.stringify(message);
  return "Đã xảy ra lỗi. Vui lòng thử lại.";
}
