export default function LocationDetail({ location, onClose }) {
  if (!location) return null;

  return (
    <div>
      <div className="lm-detail-image">
        {location.hinhAnh ? (
          <img src={location.hinhAnh} alt={location.tenViTri || "Địa điểm"} />
        ) : (
          <div className="lm-empty">
            <i className="fa-regular fa-image" />
            <strong>Địa điểm chưa có hình ảnh</strong>
          </div>
        )}
      </div>

      <div className="lm-detail-grid">
        <div>
          <small>MÃ ĐỊA ĐIỂM</small>
          <strong>{location.id ?? location.maViTri ?? "—"}</strong>
        </div>

        <div>
          <small>TÊN ĐỊA ĐIỂM</small>
          <strong>{location.tenViTri || "Chưa cập nhật"}</strong>
        </div>

        <div>
          <small>TỈNH THÀNH</small>
          <strong>{location.tinhThanh || "—"}</strong>
        </div>

        <div>
          <small>QUỐC GIA</small>
          <strong>{location.quocGia || "—"}</strong>
        </div>

        <div style={{ gridColumn: "1 / -1" }}>
          <small>HÌNH ẢNH</small>
          {location.hinhAnh ? (
            <a
              href={location.hinhAnh}
              target="_blank"
              rel="noreferrer"
              style={{ color: "#4777c4", fontSize: 12 }}
            >
              Mở hình ảnh trong tab mới
            </a>
          ) : (
            <strong>Chưa có hình ảnh</strong>
          )}
        </div>
      </div>

      <div className="lm-modal-actions">
        <button className="lm-btn lm-btn-light" onClick={onClose}>
          Đóng
        </button>
      </div>
    </div>
  );
}
