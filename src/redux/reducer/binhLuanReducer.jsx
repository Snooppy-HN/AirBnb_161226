import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { API_URL, TOKEN_CYBERSOFT } from "../../constants/appConstants";

const initialState = {
  arrCmt: [],
};

const binhLuanReducer = createSlice({
  name: "binhLuanReducer",
  initialState,
  reducers: {
    setArrCmtRedux: (state, action) => {
      state.arrCmt = action.payload;
    },
  },
});

export const { setArrCmtRedux } = binhLuanReducer.actions;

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
    } catch (error) {
      console.log("Lỗi API lấy cmt theo phòng:", error);
    }
  };
};
