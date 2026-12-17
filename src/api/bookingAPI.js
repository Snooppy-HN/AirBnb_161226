import axios from "axios";
import { API_URL, TOKEN_CYBERSOFT } from "../constants/appConstants";

const bookingsUrl = `${API_URL}/dat-phong`;

const getHeaders = () => ({
  Accept: "application/json",
  tokenCybersoft: TOKEN_CYBERSOFT,
});

// Các endpoint được khai báo trong Swagger CyberSoft.
export const bookingAPI = {
  getAll: () => axios.get(bookingsUrl, { headers: getHeaders() }),
  getById: (id) => axios.get(`${bookingsUrl}/${id}`, { headers: getHeaders() }),
  getByUser: (userId) =>
    axios.get(`${bookingsUrl}/lay-theo-nguoi-dung/${userId}`, {
      headers: getHeaders(),
    }),
  create: (payload) =>
    axios.post(bookingsUrl, payload, { headers: getHeaders() }),
  update: (id, payload) =>
    axios.put(`${bookingsUrl}/${id}`, payload, { headers: getHeaders() }),
  remove: (id) =>
    axios.delete(`${bookingsUrl}/${id}`, { headers: getHeaders() }),
};

export const unwrapBookingResponse = (response) =>
  response?.data?.content ?? response?.data;

export const getBookingList = (response) => {
  const content = unwrapBookingResponse(response);
  if (Array.isArray(content)) return content;
  if (Array.isArray(content?.data)) return content.data;
  if (Array.isArray(content?.items)) return content.items;
  if (Array.isArray(content?.bookings)) return content.bookings;
  return [];
};

export const getBookingError = (error) => {
  const content = error?.response?.data?.content;
  const message = error?.response?.data?.message;
  if (typeof content === "string") return content;
  if (typeof message === "string") return message;
  if (typeof error?.message === "string") return error.message;
  return "Không thể thực hiện thao tác đặt phòng. Vui lòng thử lại.";
};
