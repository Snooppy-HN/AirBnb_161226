const formatBirthday = (value) => {
  if (!value) return "—";
  const raw = String(value).slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [year, month, day] = raw.split("-");
    return `${day}/${month}/${year}`;
  }
  return raw;
};

export default function UserDetail({ user, onClose }) {
  if (!user) return null;
  const avatar = user.avatar || user.hinhAnh || user.image;
  const name = user.name || user.hoTen || user.tenNguoiDung || "Người dùng";
  return (
    <div
      className="um-modal-backdrop"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section
        className="um-modal um-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-detail-title"
      >
        <header className="um-modal-head">
          <div>
            <span className="um-eyebrow">HỒ SƠ TÀI KHOẢN</span>
            <h2 id="user-detail-title">Chi tiết người dùng</h2>
          </div>
          <button className="um-icon-btn" onClick={onClose} aria-label="Đóng">
            ×
          </button>
        </header>
        <div className="um-detail-profile">
          <div className="um-detail-avatar">
            {avatar ? (
              <img src={avatar} alt={name} />
            ) : (
              <i className="fa-regular fa-user" />
            )}
          </div>
          <div>
            <h3>{name}</h3>
            <span>{user.email || "Chưa có email"}</span>
          </div>
        </div>
        <div className="um-detail-grid">
          <div>
            <small>Mã người dùng</small>
            <strong>{user.id ?? user.maNguoiDung ?? "—"}</strong>
          </div>
          <div>
            <small>Số điện thoại</small>
            <strong>{user.phone || user.soDienThoai || "—"}</strong>
          </div>
          <div>
            <small>Ngày sinh</small>
            <strong>
              {user.birthday ? formatBirthday(user.birthday) : "—"}
            </strong>
          </div>
          <div>
            <small>Giới tính</small>
            <strong>
              {typeof user.gender === "boolean"
                ? user.gender
                  ? "Nam"
                  : "Nữ"
                : "—"}
            </strong>
          </div>
          <div>
            <small>Vai trò</small>
            <strong>{user.role || user.loaiNguoiDung || "USER"}</strong>
          </div>
        </div>
        <div className="um-modal-actions">
          <button className="um-btn um-btn-primary" onClick={onClose}>
            Đóng
          </button>
        </div>
      </section>
    </div>
  );
}
