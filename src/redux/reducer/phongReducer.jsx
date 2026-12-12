import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { API_URL, TOKEN_CYBERSOFT } from "../../constants/appConstants";

const initialState = {
  arrRoom: [],
  roomDetail: {},
};

const phongReducer = createSlice({
  name: "phongReducer",
  initialState,
  reducers: {
    setArrRoomRedux: (state, action) => {
      state.arrRoom = action.payload;
    },

    setRoomDetailRedux: (state, action) => {
      state.roomDetail = action.payload;
    },
  },
});

export const { setArrRoomRedux, setRoomDetailRedux } = phongReducer.actions;

export default phongReducer.reducer;

export const getPhongTheoViTriMiddlew = (maViTri) => {
  return async (dispatch) => {
    try {
      const result = await axios.get(
        `${API_URL}/phong-thue/lay-phong-theo-vi-tri?maViTri=${maViTri}`,
        {
          headers: {
            Accept: "application/json",
            tokenCybersoft: TOKEN_CYBERSOFT,
          },
        },
      );

      const actionPayload = setArrRoomRedux(result.data.content);

      dispatch(actionPayload);
    } catch (error) {
      console.log("Lỗi API lấy danh sách phòng:", error);
    }
  };
};

export const getChiTietPhongMiddlew = (id) => {
  return async (dispatch) => {
    try {
      const result = await axios.get(`${API_URL}/phong-thue/${id}`, {
        headers: {
          Accept: "application/json",
          tokenCybersoft: TOKEN_CYBERSOFT,
        },
      });

      const actionPayload = setRoomDetailRedux(result.data.content);

      dispatch(actionPayload);
    } catch (error) {
      console.log("Lỗi API lấy thông tin chi tiết phòng:", error);
    }
  };
};
