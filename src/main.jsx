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

import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import AdminPlaceholder from "./admin/AdminPlaceholder";
import UserManagement from "./admin/users/UserManagement";
import RoomManagement from "./admin/rooms/RoomManagement";
import LocationManagement from "./admin/locations/LocationManagement";
import BookingManagement from "./admin/bookings/BookingManagement";
import CommentManagement from "./admin/comments/CommentManagement";
import AdminRoute from "./admin/AdminRoute";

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

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="locations" element={<LocationManagement />} />
            <Route path="rooms" element={<RoomManagement />} />
            <Route path="bookings" element={<BookingManagement />} />
            <Route path="comments" element={<CommentManagement />} />
            <Route path="placeholder" element={<AdminPlaceholder />} />
          </Route>
        </Route>
      </Routes>
    </Provider>
  </HashRouter>,
);
