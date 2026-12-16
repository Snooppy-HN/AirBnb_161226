import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import {
  API_URL,
  TOKEN_CYBERSOFT,
  JSON_HEADERS,
} from "../../constants/appConstants";

const initialState = {
  arrCmt: [],
  userCmt: {},
  arrAllCmt: [],
};

const binhLuanReducer = createSlice({
  name: "binhLuanReducer",
  initialState,
  reducers: {
    setArrCmtRedux: (state, action) => {
      state.arrCmt = action.payload;
    },

    addUserCmtRedux: (state, action) => {
      state.userCmt = action.payload;
    },

    setArrAllCmtRedux: (state, action) => {
      state.arrAllCmt = action.payload;
    },
  },
});

export const { setArrCmtRedux, addUserCmtRedux, setArrAllCmtRedux } =
  binhLuanReducer.actions;

export default binhLuanReducer.reducer;

export const getCmtTheoPhongMiddlew = (maPhong) => {
  return async (dispatch) => {
    try {
      const result = await axios.get(
        `${API_URL}/binh-luan/lay-binh-luan-theo-phong/${maPhong}`,
        {
          headers: {
            Accept: "application/json",
            tokenCybersoft: TOKEN_CYBERSOFT,
          },
        },
      );

      const actionPayload = setArrCmtRedux(result.data.content);

      dispatch(actionPayload);

      return result.data.content;
    } catch (error) {
      throw new Error(
        error.response?.data?.content ||
          error.response?.data?.message ||
          "Không thể lấy danh sách bình luận!",
      );
    }
  };
};

export const themBinhLuanMiddlew = (binhLuanData, accessToken) => {
  return async (dispatch) => {
    try {
      const result = await axios.post(`${API_URL}/binh-luan`, binhLuanData, {
        headers: {
          Accept: "application/json",
          ...JSON_HEADERS,
          token: accessToken,
          tokenCybersoft: TOKEN_CYBERSOFT,
        },
      });

      const actionPayload = addUserCmtRedux(result.data.content);

      dispatch(actionPayload);

      return result.data.content;
    } catch (error) {
      throw new Error(
        error.response?.data?.content ||
          error.response?.data?.message ||
          "Thêm bình luận thất bại!",
      );
    }
  };
};

export const getAllCmtMiddlew = () => {
  return async (dispatch) => {
    try {
      const result = await axios.get(`${API_URL}/binh-luan`, {
        headers: {
          Accept: "application/json",
          tokenCybersoft: TOKEN_CYBERSOFT,
        },
      });

      const actionPayload = setArrAllCmtRedux(result.data.content);

      dispatch(actionPayload);

      return result.data.content;
    } catch (error) {
      throw new Error(
        error.response?.data?.content ||
          error.response?.data?.message ||
          "Không thể lấy danh sách bình luận!",
      );
    }
  };
};
