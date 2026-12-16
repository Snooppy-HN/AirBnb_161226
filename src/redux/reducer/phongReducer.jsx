import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { API_URL, TOKEN_CYBERSOFT } from "../../constants/appConstants";

const FAVORITE_STORAGE_KEY = "favoriteRoomIds";

const getSavedFavoriteRoomIds = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem(FAVORITE_STORAGE_KEY) || "[]",
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const initialState = {
  arrRoom: [],
  roomDetail: {},
  arrFavoriteRoomId: getSavedFavoriteRoomIds(),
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

    toggleFavoriteRoomRedux: (state, action) => {
      const roomId = action.payload;
      const index = state.arrFavoriteRoomId.indexOf(roomId);

      if (index === -1) {
        state.arrFavoriteRoomId.push(roomId);
      } else {
        state.arrFavoriteRoomId.splice(index, 1);
      }
    },
  },
});

export const { setArrRoomRedux, setRoomDetailRedux, toggleFavoriteRoomRedux } =
  phongReducer.actions;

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

      return result.data.content;
    } catch (error) {
      console.log("Lỗi API lấy thông tin chi tiết phòng:", error);
    }
  };
};

export const toggleFavoriteRoomMiddlew = (roomId) => {
  return (dispatch, getState) => {
    dispatch(toggleFavoriteRoomRedux(roomId));

    localStorage.setItem(
      FAVORITE_STORAGE_KEY,
      JSON.stringify(getState().phongReducer.arrFavoriteRoomId),
    );
  };
};
