import { Link, useLocation } from "react-router-dom";

const pageInfo = {
  "/admin/users": {
    title: "Quản lý người dùng",
    description: "Quản lý tài khoản và thông tin người dùng.",
    icon: "fa-users",
  },
  "/admin/locations": {
    title: "Quản lý địa điểm",
    description: "Quản lý các địa điểm lưu trú trên hệ thống.",
    icon: "fa-map-location-dot",
  },
  "/admin/rooms": {
    title: "Quản lý phòng cho thuê",
    description: "Quản lý thông tin và dịch vụ phòng cho thuê.",
    icon: "fa-house",
  },
  "/admin/bookings": {
    title: "Quản lý đặt phòng",
    description: "Theo dõi các lượt đặt phòng trên hệ thống.",
    icon: "fa-calendar-check",
  },
  "/admin/comments": {
    title: "Quản lý bình luận",
    description: "Theo dõi và quản lý bình luận của khách hàng.",
    icon: "fa-comments",
  },
};

export default function AdminPlaceholder() {
  const { pathname } = useLocation();

  const page = pageInfo[pathname];

  const isUnknownPage = !page;

  const title = isUnknownPage ? "Trang không tồn tại" : page.title;

  const description = isUnknownPage
    ? "Đường dẫn bạn truy cập không tồn tại trong khu vực quản trị."
    : page.description;

  const icon = isUnknownPage ? "fa-triangle-exclamation" : page.icon;

  return (
    <div className="admin-page admin-placeholder-page">
      <div className="admin-page-title-row">
        <div>
          <div className="admin-eyebrow">AIRBNB / ADMINISTRATION</div>

          <h1>{title}</h1>

          <p>{description}</p>
        </div>
      </div>

      <div className="admin-coming-card">
        <div className="admin-coming-icon">
          <i className={`fa-solid ${icon}`} />
        </div>

        <h2>
          {isUnknownPage
            ? "Không tìm thấy trang"
            : "Chức năng đang được hoàn thiện"}
        </h2>

        <p>
          {isUnknownPage
            ? "Vui lòng quay lại Dashboard hoặc chọn một chức năng từ menu quản trị."
            : "Khu vực này chưa được kết nối với giao diện quản lý. Vui lòng quay lại sau."}
        </p>

        <span className="admin-coming-badge">
          {isUnknownPage ? "404 - NOT FOUND" : "COMING SOON"}
        </span>

        <div className="admin-placeholder-actions">
          <Link to="/admin" className="admin-placeholder-button">
            <i className="fa-solid fa-chart-pie" />
            Về Dashboard
          </Link>

          <Link to="/" className="admin-placeholder-link">
            Về trang khách hàng
          </Link>
        </div>
      </div>
    </div>
  );
}
