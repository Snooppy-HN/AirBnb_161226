import { createRoot } from "react-dom/client";
import "./assets/css/main.css";
import { HashRouter, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./redux/store";
import HomTemplate from "./template/HomTemplate";
import IndexPage from "./page/IndexPage";
import RoomPage from "./page/RoomPage";
import LoginPage from "./page/LoginPage";
import RegisterPage from "./page/RegisterPage";
import ProfilePage from "./page/ProfilePage";
import RoomDetail from "./page/RoomDetail";
import EditProfile from "./page/EditProfile";

createRoot(document.getElementById("root")).render(
  <HashRouter>
    <Provider store={store}>
      <Routes>
        <Route path="" element={<HomTemplate />}>
          <Route path="/" element={<IndexPage />} />
          <Route path="/rooms/:maViTri?" element={<RoomPage />} />
          <Route path="/room-detail/:id?" element={<RoomDetail />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/edit-profile" element={<EditProfile />} />
        </Route>
      </Routes>
    </Provider>
  </HashRouter>,
);
