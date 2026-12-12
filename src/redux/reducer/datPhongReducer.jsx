import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import {
  API_URL,
  TOKEN_CYBERSOFT,
  JSON_HEADERS,
} from "../../constants/appConstants";

const initialState = {
  arrBookedRoom: [],
};

const datPhongReducer = createSlice({
  name: "datPhongReducer",
  initialState,
  reducers: {
    setBookedRoomRedux: (state, action) => {
      state.arrBookedRoom = action.payload;
    },

    addBookedRoomRedux: (state, action) => {
      state.arrBookedRoom.push(action.payload);
    },
  },
});

export const { setBookedRoomRedux, addBookedRoomRedux } =
  datPhongReducer.actions;

export default datPhongReducer.reducer;

export const getPhongDaDatMiddlew = () => {
  return async (dispatch) => {
    try {
      const result = await axios.get(`${API_URL}/dat-phong`, {
        headers: {
          Accept: "application/json",
          tokenCybersoft: TOKEN_CYBERSOFT,
        },
      });

      const actionPayload = setBookedRoomRedux(result.data.content);

      dispatch(actionPayload);
    } catch (error) {
      console.log("Lỗi API lấy danh sách phòng đã đặt:", error);
    }
  };
};

export const datPhongMiddlew = (bookingData) => {
  return async (dispatch) => {
    try {
      const result = await axios.post(`${API_URL}/dat-phong`, bookingData, {
        headers: {
          Accept: "application/json",
          ...JSON_HEADERS,
          tokenCybersoft: TOKEN_CYBERSOFT,
        },
      });

      const actionPayload = addBookedRoomRedux(result.data.content);

      dispatch(actionPayload);
    } catch (error) {
      console.log("Lỗi API đặt phòng:", error.response?.data || error);
    }
  };
};
