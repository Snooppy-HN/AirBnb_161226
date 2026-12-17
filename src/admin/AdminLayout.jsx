import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { logoutApi } from "../redux/reducer/userReducer";

import "./admin.css";

const menuGroups = [
  {
    title: "TỔNG QUAN",
    items: [
      {
        to: "/admin",
        label: "Dashboard",
        icon: "fa-chart-pie",
        end: true,
      },
    ],
  },
  {
    title: "QUẢN LÝ HỆ THỐNG",
    items: [
      {
        to: "/admin/users",
        label: "Người dùng",
        icon: "fa-users",
      },
      {
        to: "/admin/locations",
        label: "Địa điểm",
        icon: "fa-map-location-dot",
      },
      {
        to: "/admin/rooms",
        label: "Phòng cho thuê",
        icon: "fa-house",
      },
      {
        to: "/admin/bookings",
        label: "Đặt phòng",
        icon: "fa-calendar-check",
      },
      {
        to: "/admin/comments",
        label: "Bình luận",
        icon: "fa-comments",
      },
    ],
  },
];

const getCurrentPage = (pathname) => {
  const allItems = menuGroups.flatMap((group) => group.items);

  return (
    allItems.find((item) =>
      item.end
        ? pathname === item.to
        : pathname === item.to || pathname.startsWith(`${item.to}/`),
    ) || {
      label: "Quản trị",
      icon: "fa-gear",
      to: "/admin",
    }
  );
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Lấy thông tin tài khoản đang đăng nhập từ Redux
  const userLogin = useSelector((state) => state.userReducer?.userLogin);

  const displayName = userLogin?.name || "Quản trị viên";

  const displayEmail = userLogin?.email || "Admin account";

  // Tạo chữ viết tắt cho avatar
  const avatarText = displayName
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  const currentPage = getCurrentPage(location.pathname);

  // Đóng sidebar khi nhấn phím ESC
  useEffect(() => {
    if (!sidebarOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen]);

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  // Đăng xuất tài khoản
  const handleLogout = () => {
    dispatch(logoutApi());

    closeSidebar();

    navigate("/login", {
      replace: true,
    });
  };

  return (
    <div className="admin-shell">
      {/* SIDEBAR BACKDROP */}
      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          aria-label="Đóng menu"
          onClick={closeSidebar}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        {/* BRAND */}
        <div className="admin-brand">
          <div className="admin-brand-mark">
            <i className="fa-brands fa-airbnb" />
          </div>

          <div>
            <div className="admin-brand-name">airbnb</div>

            <div className="admin-brand-caption">ADMIN CONSOLE</div>
          </div>

          <button
            type="button"
            className="admin-icon-button admin-mobile-close"
            onClick={closeSidebar}
            aria-label="Đóng menu"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        {/* WORKSPACE */}
        <div className="admin-workspace">
          <div className="admin-workspace-avatar">
            <i className="fa-solid fa-building-shield" />
          </div>

          <div className="admin-workspace-copy">
            <strong>Airbnb Workspace</strong>
            <span>Khu vực quản trị</span>
          </div>

          <i className="fa-solid fa-chevron-down admin-workspace-chevron" />
        </div>

        {/* MENU */}
        <nav className="admin-nav" aria-label="Điều hướng quản trị">
          {menuGroups.map((group) => (
            <div className="admin-nav-group" key={group.title}>
              <div className="admin-nav-heading">{group.title}</div>

              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `admin-nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <i className={`fa-solid ${item.icon}`} />

                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* SIDEBAR BOTTOM */}
        <div className="admin-sidebar-bottom">
          <div className="admin-help-card">
            <div className="admin-help-icon">
              <i className="fa-regular fa-circle-question" />
            </div>

            <strong>Trợ giúp quản trị</strong>

            <p>
              Quản lý hệ thống Airbnb và theo dõi các hoạt động trên nền tảng.
            </p>

            <button type="button" onClick={() => navigate("/")}>
              Về trang khách hàng
              <i className="fa-solid fa-arrow-up-right-from-square" />
            </button>
          </div>

          {/* ADMIN ACCOUNT */}
          <div className="admin-user-mini">
            <div className="admin-user-avatar">{avatarText || "AD"}</div>

            <div className="admin-user-copy">
              <strong>{displayName}</strong>
              <span>{displayEmail}</span>
            </div>

            <button
              type="button"
              className="admin-icon-button"
              title="Đăng xuất"
              aria-label="Đăng xuất"
              onClick={handleLogout}
            >
              <i className="fa-solid fa-right-from-bracket" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className="admin-main">
        {/* HEADER */}
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-icon-button admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Mở menu"
            >
              <i className="fa-solid fa-bars" />
            </button>

            <div className="admin-breadcrumb">
              <span>Workspace</span>

              <i className="fa-solid fa-chevron-right" />

              <strong>{currentPage.label}</strong>
            </div>
          </div>

          <div className="admin-topbar-right">
            <div className="admin-system-status">
              <span />
              Khu vực quản trị
            </div>

            {/* ACCOUNT */}
            <div className="admin-topbar-profile">
              <div className="admin-user-avatar">{avatarText || "AD"}</div>

              <span>{displayName}</span>

              <i className="fa-solid fa-chevron-down" />
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="admin-content">
          <Outlet />
        </main>

        {/* FOOTER */}
        <footer className="admin-footer">
          <span>© {new Date().getFullYear()} Airbnb Admin</span>

          <span>Hệ thống quản lý đặt phòng</span>
        </footer>
      </div>
    </div>
  );
}
