import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { userAPI, getUserList } from "../api/userAPI";

import { locationAPI, getLocationList } from "../api/locationAPI";

import { roomAPI, getRoomList } from "../api/roomAPI";

import { bookingAPI, getBookingList } from "../api/bookingAPI";

const initialStats = [
  {
    key: "users",
    label: "Tổng người dùng",
    icon: "fa-users",
    tone: "pink",
  },
  {
    key: "rooms",
    label: "Phòng cho thuê",
    icon: "fa-house",
    tone: "purple",
  },
  {
    key: "locations",
    label: "Địa điểm",
    icon: "fa-map-location-dot",
    tone: "blue",
  },
  {
    key: "bookings",
    label: "Lượt đặt phòng",
    icon: "fa-calendar-check",
    tone: "orange",
  },
];

const shortcuts = [
  {
    label: "Thêm phòng mới",
    desc: "Đăng một chỗ ở lên hệ thống",
    icon: "fa-house-circle-check",
    href: "/admin/rooms",
  },
  {
    label: "Quản lý người dùng",
    desc: "Xem và cập nhật tài khoản",
    icon: "fa-user-group",
    href: "/admin/users",
  },
  {
    label: "Quản lý địa điểm",
    desc: "Cập nhật khu vực lưu trú",
    icon: "fa-map-location-dot",
    href: "/admin/locations",
  },
];

const formatDate = (value) => {
  if (!value) return "--";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "--";

  return date.toLocaleDateString("vi-VN");
};

const getBookingInfo = (booking) => ({
  id: booking.id ?? "--",
  roomId: booking.maPhong ?? "--",
  userId: booking.maNguoiDung ?? "--",
  date: booking.ngayDen,
  guests: booking.soLuongKhach ?? "--",
});

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: null,
    rooms: null,
    locations: null,
    bookings: null,
  });

  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");

    const requests = await Promise.allSettled([
      userAPI.getAll(),
      roomAPI.getAll(),
      locationAPI.getAll(),
      bookingAPI.getAll(),
    ]);

    const [usersResult, roomsResult, locationsResult, bookingsResult] =
      requests;

    const nextStats = {
      users:
        usersResult.status === "fulfilled"
          ? getUserList(usersResult.value).length
          : null,

      rooms:
        roomsResult.status === "fulfilled"
          ? getRoomList(roomsResult.value).length
          : null,

      locations:
        locationsResult.status === "fulfilled"
          ? getLocationList(locationsResult.value).length
          : null,

      bookings:
        bookingsResult.status === "fulfilled"
          ? getBookingList(bookingsResult.value).length
          : null,
    };

    setStats(nextStats);

    if (bookingsResult.status === "fulfilled") {
      const bookings = getBookingList(bookingsResult.value);

      setRecentBookings(bookings.slice(0, 5).map(getBookingInfo));
    } else {
      setRecentBookings([]);
    }

    const failedCount = requests.filter(
      (item) => item.status === "rejected",
    ).length;

    if (failedCount > 0) {
      setError(
        `Có ${failedCount}/4 nhóm dữ liệu chưa tải được. Vui lòng kiểm tra API hoặc kết nối mạng.`,
      );
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    const loadDashboard = async () => {
      await fetchDashboardData();
    };

    loadDashboard();
  }, [fetchDashboardData]);

  return (
    <div className="admin-page">
      {/* Welcome */}
      <section className="admin-welcome">
        <div>
          <div className="admin-eyebrow">TỔNG QUAN HỆ THỐNG</div>

          <h1>
            Chào mừng trở lại <span>👋</span>
          </h1>

          <p>
            Đây là không gian quản trị Airbnb. Theo dõi và quản lý hoạt động của
            hệ thống tại đây.
          </p>
        </div>

        <div className="admin-welcome-art">
          <i className="fa-brands fa-airbnb" />
          <span>HOST &amp; STAY</span>
        </div>
      </section>

      {/* Statistics */}
      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Tổng quan</h2>
            <p>Các chỉ số chính của hệ thống</p>
          </div>

          <button
            className="admin-refresh-button"
            type="button"
            onClick={fetchDashboardData}
            disabled={loading}
          >
            <i
              className={`fa-solid fa-rotate ${
                loading ? "admin-spinning" : ""
              }`}
            />
            {loading ? "Đang tải..." : "Làm mới dữ liệu"}
          </button>
        </div>

        {error && (
          <div className="admin-dashboard-error">
            <i className="fa-solid fa-circle-exclamation" />
            {error}
          </div>
        )}

        <div className="admin-stat-grid">
          {initialStats.map((stat) => (
            <article className="admin-stat-card" key={stat.key}>
              <div className={`admin-stat-icon ${stat.tone}`}>
                <i className={`fa-solid ${stat.icon}`} />
              </div>

              <div className="admin-stat-label">{stat.label}</div>

              <div className="admin-stat-value">
                {loading && stats[stat.key] === null
                  ? "..."
                  : stats[stat.key] === null
                    ? "--"
                    : stats[stat.key].toLocaleString("vi-VN")}
              </div>

              <div className="admin-stat-note">
                <i className="fa-solid fa-database" />
                Dữ liệu từ hệ thống
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Shortcuts */}
      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Truy cập nhanh</h2>
            <p>Các tác vụ quản trị thường dùng</p>
          </div>
        </div>

        <div className="admin-shortcut-grid">
          {shortcuts.map((item) => (
            <Link
              className="admin-shortcut-card"
              to={item.href}
              key={item.label}
            >
              <div className="admin-shortcut-icon">
                <i className={`fa-solid ${item.icon}`} />
              </div>

              <div className="admin-shortcut-copy">
                <strong>{item.label}</strong>
                <span>{item.desc}</span>
              </div>

              <i className="fa-solid fa-arrow-up-right-from-square admin-shortcut-arrow" />
            </Link>
          ))}
        </div>
      </section>

      {/* Bookings */}
      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Danh sách đặt phòng</h2>
            <p>Các bản ghi đặt phòng từ hệ thống</p>
          </div>

          <Link to="/admin/bookings" className="admin-view-all">
            Xem tất cả
            <i className="fa-solid fa-arrow-right" />
          </Link>
        </div>

        <div className="admin-dashboard-table-wrap">
          <table className="admin-dashboard-table">
            <thead>
              <tr>
                <th>Mã đặt phòng</th>
                <th>Mã phòng</th>
                <th>Người đặt</th>
                <th>Ngày đến</th>
                <th>Số khách</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="admin-table-message">
                    <i className="fa-solid fa-spinner admin-spinning" />
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : recentBookings.length > 0 ? (
                recentBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <strong>#{booking.id}</strong>
                    </td>
                    <td>#{booking.roomId}</td>
                    <td>#{booking.userId}</td>
                    <td>{formatDate(booking.date)}</td>
                    <td>{booking.guests}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="admin-table-message">
                    {error
                      ? "Không thể tải danh sách đặt phòng."
                      : "Chưa có dữ liệu đặt phòng."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
