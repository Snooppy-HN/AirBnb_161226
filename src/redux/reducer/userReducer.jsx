import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import {
  API_URL,
  JSON_HEADERS,
  TOKEN_CYBERSOFT,
} from "../../constants/appConstants";

const initialState = {
  userLogin: JSON.parse(localStorage.getItem("userLogin") || "null"),
  accessToken: localStorage.getItem("accessToken") || null,
  userProfile: {},
};

const userReducer = createSlice({
  name: "userReducer",
  initialState,
  reducers: {
    setUserLoginRedux: (state, action) => {
      state.userLogin = action.payload;
      state.accessToken = action.payload.accessToken;
    },

    setUserProfileRedux: (state, action) => {
      state.userProfile = action.payload;
    },

    clearUserLoginRedux: (state) => {
      state.userLogin = null;
      state.accessToken = null;
      state.userProfile = {};
    },
  },
});

export const { setUserLoginRedux, clearUserLoginRedux, setUserProfileRedux } =
  userReducer.actions;

export default userReducer.reducer;

export const registerApi = (userData) => {
  return async () => {
    try {
      const result = await axios.post(
        `${API_URL}/auth/signup`,
        {
          id: 0,
          name: userData.name.trim(),
          email: userData.email.trim(),
          password: userData.password,
          phone: userData.phone.trim(),
          birthday: userData.birthday,
          gender: userData.gender,
          role: "USER",
        },
        {
          headers: {
            Accept: "application/json",
            ...JSON_HEADERS,
            tokenCybersoft: TOKEN_CYBERSOFT,
          },
        },
      );

      alert("Đăng ký thành công!");

      return result.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.content ||
          error.response?.data?.message ||
          "Đăng ký thất bại!",
      );
    }
  };
};

export const loginApi = (userData) => {
  return async (dispatch) => {
    try {
      const result = await axios.post(
        `${API_URL}/auth/signin`,
        {
          email: userData.email.trim(),
          password: userData.password,
        },
        {
          headers: {
            Accept: "application/json",
            ...JSON_HEADERS,
            tokenCybersoft: TOKEN_CYBERSOFT,
          },
        },
      );

      const data = result.data.content;

      if (!data?.user || !data?.token) {
        throw new Error("Không nhận được thông tin tài khoản hoặc token!");
      }

      const { password, ...userInfo } = data.user;

      const userLogin = {
        ...userInfo,
        accessToken: data.token,
      };

      localStorage.setItem("accessToken", data.token);
      localStorage.setItem("userLogin", JSON.stringify(userLogin));

      dispatch(setUserLoginRedux(userLogin));

      return userLogin;
    } catch (error) {
      throw new Error(
        error.response?.data?.content ||
          error.response?.data?.message ||
          error.message ||
          "Đăng nhập thất bại!",
      );
    }
  };
};

export const facebookLoginApi = (facebookToken) => {
  return async (dispatch) => {
    try {
      if (!facebookToken) {
        throw new Error("Không nhận được Facebook Access Token!");
      }

      const result = await axios.post(
        "https://apistore.cybersoft.edu.vn/api/Users/facebooklogin",
        { facebookToken },
        {
          headers: {
            Accept: "application/json",
            ...JSON_HEADERS,
            tokenCybersoft: TOKEN_CYBERSOFT,
          },
        },
      );

      const data = result.data?.content;
      const userData = data?.user || data;
      const accessToken = data?.accessToken || data?.token;

      if (!userData || !accessToken) {
        throw new Error(
          "Backend không trả về thông tin tài khoản hoặc accessToken!",
        );
      }

      const { password, ...userInfo } = userData;
      const userLogin = {
        ...userInfo,
        accessToken,
      };

      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("userLogin", JSON.stringify(userLogin));

      dispatch(setUserLoginRedux(userLogin));

      return userLogin;
    } catch (error) {
      const apiMessage =
        error.response?.data?.message || error.response?.data?.content;

      throw new Error(
        (typeof apiMessage === "string" && apiMessage.trim()) ||
          error.message ||
          "Đăng nhập bằng Facebook thất bại!",
      );
    }
  };
};

export const getUserProfileApi = (userId) => {
  return async (dispatch, getState) => {
    try {
      const id = userId || getState().userReducer?.userLogin?.id;

      if (!id) {
        throw new Error(
          "Không tìm thấy mã người dùng. Vui lòng đăng nhập lại!",
        );
      }

      const result = await axios.get(`${API_URL}/users/${id}`, {
        headers: {
          Accept: "application/json",
          ...JSON_HEADERS,
          tokenCybersoft: TOKEN_CYBERSOFT,
        },
      });

      const profile = result.data.content;

      const { password, ...profileInfo } = profile;

      dispatch(setUserProfileRedux(profileInfo));
    } catch (error) {
      console.log("Lỗi API lấy thông tin user:", error);
    }
  };
};

export const updateUserProfileApi = (profileData) => {
  return async (dispatch, getState) => {
    try {
      const userState = getState().userReducer || {};
      const currentUser = userState.userLogin || {};
      const currentProfile = userState.userProfile || {};

      const id = profileData.id || currentProfile.id || currentUser.id;

      if (!id) {
        throw new Error("Không tìm thấy mã người dùng!");
      }

      const requestData = {
        id: Number(id),
        name: profileData.name.trim(),
        email: profileData.email.trim(),
        phone: profileData.phone.trim(),
        birthday: profileData.birthday,
        gender: profileData.gender,
        role: currentProfile.role || currentUser.role || "USER",
      };

      const result = await axios.put(`${API_URL}/users/${id}`, requestData, {
        headers: {
          Accept: "application/json",
          ...JSON_HEADERS,
          "Content-Type": "application/json-patch+json",
          tokenCybersoft: TOKEN_CYBERSOFT,
        },
      });

      const responseData = result.data?.content || requestData;

      const { password, ...responseProfile } = responseData;

      const updatedProfile = {
        ...currentProfile,
        ...requestData,
        ...responseProfile,
      };

      const updatedUserLogin = {
        ...currentUser,
        ...updatedProfile,
        accessToken: currentUser.accessToken || userState.accessToken,
      };

      delete updatedProfile.password;
      delete updatedUserLogin.password;

      dispatch(setUserProfileRedux(updatedProfile));
      dispatch(setUserLoginRedux(updatedUserLogin));

      localStorage.setItem("userLogin", JSON.stringify(updatedUserLogin));

      return updatedProfile;
    } catch (error) {
      throw new Error(
        error.response?.data?.content ||
          error.response?.data?.message ||
          error.message ||
          "Cập nhật thông tin cá nhân thất bại!",
      );
    }
  };
};

export const uploadAvatarApi = (avatarFile) => {
  return async (dispatch, getState) => {
    try {
      const userState = getState().userReducer;
      const userLogin = userState.userLogin;

      if (!userLogin?.id) {
        throw new Error("Vui lòng đăng nhập lại!");
      }

      const formData = new FormData();
      formData.append("formFile", avatarFile);

      const result = await axios.post(
        `${API_URL}/users/upload-avatar`,
        formData,
        {
          headers: {
            Accept: "application/json",
            token: userState.accessToken || userLogin.accessToken,
            tokenCybersoft: TOKEN_CYBERSOFT,
          },
        },
      );

      const updatedProfile = result.data.content;

      if (!updatedProfile?.avatar) {
        throw new Error("Không nhận được ảnh đại diện mới!");
      }

      const { password, ...profileInfo } = updatedProfile;

      const updatedUserLogin = {
        ...userLogin,
        ...profileInfo,
        accessToken: userState.accessToken || userLogin.accessToken,
      };

      dispatch(setUserProfileRedux(profileInfo));
      dispatch(setUserLoginRedux(updatedUserLogin));

      localStorage.setItem("userLogin", JSON.stringify(updatedUserLogin));

      return profileInfo;
    } catch (error) {
      throw new Error(
        error.response?.data?.content ||
          error.response?.data?.message ||
          error.message ||
          "Cập nhật ảnh đại diện thất bại!",
      );
    }
  };
};

export const logoutApi = () => {
  return (dispatch) => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("userLogin");

    dispatch(clearUserLoginRedux());
  };
};
