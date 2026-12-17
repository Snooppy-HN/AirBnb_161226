import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

export default function AdminRoute() {
  const location = useLocation();

  const userLogin = useSelector((state) => state.userReducer?.userLogin);

  const accessToken = useSelector((state) => state.userReducer?.accessToken);

  // Kiểm tra cả Redux và localStorage để xử lý khi tải lại trang.
  const savedToken = localStorage.getItem("accessToken");
  const savedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("userLogin") || "null");
    } catch {
      return null;
    }
  })();

  const token = accessToken || savedToken;
  const user = userLogin || savedUser;

  // Chưa đăng nhập hoặc không có token.
  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Chỉ tài khoản ADMIN được truy cập.
  const role = String(user.role || "")
    .trim()
    .toUpperCase();

  if (role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
