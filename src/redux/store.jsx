import { configureStore } from "@reduxjs/toolkit";
import viTriReducer from "./reducer/viTriReducer.jsx";
import phongReducer from "./reducer/phongReducer.jsx";
import binhLuanReducer from "./reducer/binhLuanReducer.jsx";
import datPhongReducer from "./reducer/datPhongReducer.jsx";
import userReducer from "./reducer/userReducer";

export const store = configureStore({
  reducer: {
    viTriReducer,
    phongReducer,
    binhLuanReducer,
    datPhongReducer,
    userReducer,
  },
});
