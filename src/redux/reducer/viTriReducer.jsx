import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { API_URL, TOKEN_CYBERSOFT } from "../../constants/appConstants";

const initialState = {
  arrLocation: [],
  arrRecentLocation: [],
};

const viTriReducer = createSlice({
  name: "viTriReducer",
  initialState,
  reducers: {
    setArrLocationRedux: (state, action) => {
      state.arrLocation = action.payload;
    },

    setArrRecentLocationRedux: (state, action) => {
      state.arrRecentLocation = action.payload;
    },
  },
});

export const { setArrLocationRedux, setArrRecentLocationRedux } =
  viTriReducer.actions;

export default viTriReducer.reducer;

export const getViTriMiddlew = () => {
  return async (dispatch) => {
    try {
      const result = await axios.get(`${API_URL}/vi-tri`, {
        headers: {
          Accept: "application/json",
          tokenCybersoft: TOKEN_CYBERSOFT,
        },
      });

      const actionPayload = setArrLocationRedux(result.data.content);

      dispatch(actionPayload);
    } catch (error) {
      console.log("Lỗi API lấy danh sách vị trí:", error);
    }
  };
};

export const getViTriGanDayMiddlew = () => {
  return async (dispatch) => {
    try {
      const result = await axios.get(
        `${API_URL}/vi-tri/phan-trang-tim-kiem?pageIndex=${"1"}&pageSize=${"8"}&keyword=${""}`,
        {
          headers: {
            Accept: "application/json",
            tokenCybersoft: TOKEN_CYBERSOFT,
          },
        },
      );

      const actionPayload = setArrRecentLocationRedux(result.data.content.data);

      dispatch(actionPayload);
    } catch (error) {
      console.log("Lỗi API lấy địa điểm gần đây:", error);
    }
  };
};
