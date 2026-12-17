import { useEffect, useMemo, useState } from "react";
import {
  bookingAPI,
  getBookingError,
  getBookingList,
} from "../../api/bookingAPI";

const PAGE_SIZE = 8;
const EMPTY_FORM = {
  maPhong: "",
  maNguoiDung: "",
  ngayDen: "",
  ngayDi: "",
  soLuongKhach: "1",
};

function toDateTimeLocal(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("vi-VN");
}

/** Tạo danh sách số trang gọn giống Users: 1 … 4 5 6 … 20 */
function getVisiblePages(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }
  if (current >= total - 2) {
    pages.add(total - 1);
    pages.add(total - 2);
    pages.add(total - 3);
  }

  return [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
}

export default function BookingManagement() {
  const [bookings, setBookings] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [guestFilter, setGuestFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await bookingAPI.getAll();
      setBookings(getBookingList(response));
    } catch (requestError) {
      setError(getBookingError(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const filteredBookings = useMemo(() => {
    const search = keyword.trim().toLocaleLowerCase("vi-VN");
    return bookings.filter((booking) => {
      const matchesKeyword =
        !search ||
        [booking.id, booking.maPhong, booking.maNguoiDung].some((value) =>
          String(value ?? "")
            .toLocaleLowerCase("vi-VN")
            .includes(search),
        );
      const matchesGuests =
        guestFilter === "all" ||
        Number(booking.soLuongKhach) === Number(guestFilter);
      return matchesKeyword && matchesGuests;
    });
  }, [bookings, keyword, guestFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBookings.length / PAGE_SIZE),
  );
  const currentPage = Math.min(page, totalPages);
  const visibleBookings = filteredBookings.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const visiblePages = getVisiblePages(currentPage, totalPages);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setFormError("");
    setModal({ type: "create" });
  };

  const openEdit = (booking) => {
    setForm({
      maPhong: String(booking.maPhong ?? ""),
      maNguoiDung: String(booking.maNguoiDung ?? ""),
      ngayDen: toDateTimeLocal(booking.ngayDen),
      ngayDi: toDateTimeLocal(booking.ngayDi),
      soLuongKhach: String(booking.soLuongKhach ?? 1),
    });
    setFormError("");
    setModal({ type: "edit", booking });
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setFormError("");

    const maPhong = Number(form.maPhong);
    const maNguoiDung = Number(form.maNguoiDung);
    const soLuongKhach = Number(form.soLuongKhach);
    const ngayDen = new Date(form.ngayDen);
    const ngayDi = new Date(form.ngayDi);

    if (!Number.isInteger(maPhong) || maPhong <= 0) {
      setFormError("Mã phòng phải là số nguyên lớn hơn 0.");
      return;
    }
    if (!Number.isInteger(maNguoiDung) || maNguoiDung <= 0) {
      setFormError("Mã người dùng phải là số nguyên lớn hơn 0.");
      return;
    }
    if (
      !form.ngayDen ||
      !form.ngayDi ||
      Number.isNaN(ngayDen.getTime()) ||
      Number.isNaN(ngayDi.getTime())
    ) {
      setFormError("Vui lòng nhập đầy đủ ngày đến và ngày đi.");
      return;
    }
    if (ngayDi <= ngayDen) {
      setFormError("Ngày đi phải sau ngày đến.");
      return;
    }
    if (!Number.isInteger(soLuongKhach) || soLuongKhach < 1) {
      setFormError("Số lượng khách phải là số nguyên ít nhất bằng 1.");
      return;
    }

    const payload = {
      maPhong,
      maNguoiDung,
      ngayDen: ngayDen.toISOString(),
      ngayDi: ngayDi.toISOString(),
      soLuongKhach,
    };

    try {
      setSaving(true);
      if (modal.type === "edit") {
        await bookingAPI.update(modal.booking.id, {
          id: modal.booking.id,
          ...payload,
        });
      } else {
        await bookingAPI.create(payload);
      }
      setModal(null);
      await loadBookings();
    } catch (requestError) {
      setFormError(getBookingError(requestError));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (booking) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa đặt phòng #${booking.id}? Thao tác này không thể hoàn tác.`,
    );
    if (!confirmed) return;

    try {
      setError("");
      await bookingAPI.remove(booking.id);
      await loadBookings();
    } catch (requestError) {
      setError(getBookingError(requestError));
    }
  };

  const firstItem = filteredBookings.length
    ? (currentPage - 1) * PAGE_SIZE + 1
    : 0;
  const lastItem = Math.min(currentPage * PAGE_SIZE, filteredBookings.length);

  return (
    <main className="booking-admin">
      <style>{`
        .booking-admin{padding:28px;min-height:100%;color:#222;background:#f7f7f7}
        .booking-admin *{box-sizing:border-box}
        .booking-admin-head{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:22px}
        .booking-admin-head h1{font-size:25px;margin:0 0 6px;font-weight:700}
        .booking-admin-head p{margin:0;color:#717171;font-size:14px}
        .booking-admin-btn{border:0;border-radius:9px;padding:10px 15px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px}
        .booking-admin-primary{background:#ff385c;color:white}.booking-admin-primary:hover{background:#e83252}
        .booking-admin-light{background:#f2f2f2;color:#333}.booking-admin-light:hover{background:#e8e8e8}
        .booking-admin-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:18px}
        .booking-admin-stat{background:#fff;border:1px solid #eee;border-radius:12px;padding:17px 19px}
        .booking-admin-stat span{display:block;color:#717171;font-size:13px;margin-bottom:8px}.booking-admin-stat strong{font-size:25px}
        .booking-admin-toolbar{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid #eee;border-radius:12px;padding:14px;margin-bottom:14px}
        .booking-admin-search{position:relative;flex:1}.booking-admin-search input{width:100%;padding:11px 13px 11px 38px;border:1px solid #ddd;border-radius:8px;outline:none;font-size:14px}
        .booking-admin-search input:focus,.booking-admin-toolbar select:focus,.booking-admin-form input:focus{border-color:#ff385c;box-shadow:0 0 0 3px #ff385c18}
        .booking-admin-search span{position:absolute;left:13px;top:10px;color:#888}.booking-admin-toolbar select{min-width:165px;padding:11px;border:1px solid #ddd;border-radius:8px;background:white;color:#333}
        .booking-admin-alert{padding:12px 14px;background:#fff0f0;border:1px solid #ffd0d0;color:#b42318;border-radius:9px;margin-bottom:14px;font-size:14px}
        .booking-admin-tablebox{overflow:auto;background:white;border:1px solid #eee;border-radius:12px}
        .booking-admin-table{width:100%;border-collapse:collapse;min-width:780px}.booking-admin-table th,.booking-admin-table td{padding:14px 16px;text-align:left;border-bottom:1px solid #f0f0f0;font-size:13px;white-space:nowrap}
        .booking-admin-table th{background:#fafafa;color:#666;font-size:12px;font-weight:700}.booking-admin-table tbody tr:hover{background:#fffafa}.booking-admin-table tbody tr:last-child td{border-bottom:0}
        .booking-admin-id{font-weight:700;color:#222}.booking-admin-badge{display:inline-flex;padding:5px 9px;border-radius:20px;background:#f2f2f2;color:#444;font-weight:600;font-size:12px}
        .booking-admin-actions{display:flex;gap:7px}.booking-admin-action{border:0;border-radius:7px;padding:7px 9px;cursor:pointer;font-size:12px;font-weight:600}.booking-admin-view{background:#eef5ff;color:#2463a6}.booking-admin-edit{background:#fff5e8;color:#9a5a00}.booking-admin-delete{background:#fff0f0;color:#c62828}
        .booking-admin-empty{text-align:center!important;padding:34px!important;color:#777!important}
        .booking-admin-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 2px;color:#777;font-size:13px}
        .booking-admin-pages{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
        .booking-admin-page{min-width:32px;height:32px;padding:0 8px;border:1px solid #e5e5e5;border-radius:7px;background:white;color:#444;cursor:pointer}
        .booking-admin-page.active{background:#ff385c;color:white;border-color:#ff385c}
        .booking-admin-page:disabled{opacity:.4;cursor:not-allowed}
        .booking-admin-ellipsis{padding:0 4px;color:#999}
        .booking-admin-overlay{position:fixed;inset:0;background:#0008;display:flex;align-items:center;justify-content:center;padding:16px;z-index:1200}
        .booking-admin-modal{width:100%;max-width:520px;max-height:90vh;overflow:auto;background:#fff;border-radius:15px;padding:23px;box-shadow:0 15px 50px #0002}
        .booking-admin-modal-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}.booking-admin-modal-head h2{font-size:19px;margin:0}
        .booking-admin-close{border:0;background:#f3f3f3;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:18px}
        .booking-admin-form{display:grid;grid-template-columns:1fr 1fr;gap:13px}
        .booking-admin-field{display:flex;flex-direction:column;gap:6px}.booking-admin-field.full{grid-column:1/-1}
        .booking-admin-field label{font-size:13px;font-weight:600;color:#444}
        .booking-admin-form input{width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;outline:none;font:inherit}
        .booking-admin-form-error{grid-column:1/-1;padding:10px;background:#fff0f0;color:#b42318;border-radius:8px;font-size:13px}
        .booking-admin-modal-actions{grid-column:1/-1;display:flex;justify-content:flex-end;gap:9px;margin-top:8px}
        .booking-admin-detail{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        .booking-admin-detail div{padding:12px;background:#fafafa;border-radius:9px}
        .booking-admin-detail span{display:block;color:#888;font-size:12px;margin-bottom:5px}
        .booking-admin-detail strong{font-size:14px;overflow-wrap:anywhere}
        /* iPad ngang và tablet */
@media (max-width: 1024px) {
  .booking-admin {
    padding: 22px;
  }

  .booking-admin-tablebox {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .booking-admin-table {
    min-width: 780px;
  }

  .booking-admin-stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .booking-admin-toolbar {
    flex-wrap: wrap;
  }
}

/* iPad dọc và điện thoại */
@media (max-width: 760px) {
  .booking-admin {
    padding: 17px;
  }

  .booking-admin-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .booking-admin-head > div:last-child {
    width: 100%;
  }

  .booking-admin-head > div:last-child button {
    flex: 1;
  }

  .booking-admin-stats {
    grid-template-columns: 1fr 1fr;
  }

  .booking-admin-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .booking-admin-toolbar select {
    width: 100%;
  }

  .booking-admin-footer {
    align-items: flex-start;
    flex-direction: column;
  }
}

/* iPhone */
@media (max-width: 460px) {
  .booking-admin {
    padding: 13px;
  }

  .booking-admin-head h1 {
    font-size: 21px;
  }

  .booking-admin-stats {
    grid-template-columns: 1fr;
  }

  .booking-admin-form,
  .booking-admin-detail {
    grid-template-columns: 1fr;
  }

  .booking-admin-modal {
    padding: 17px;
  }

  .booking-admin-overlay {
    align-items: flex-start;
    padding: 12px;
  }

  .booking-admin-pages {
    gap: 4px;
  }
}
      `}</style>

      <header className="booking-admin-head">
        <div>
          <h1>Quản lý đặt phòng</h1>
          <p>Theo dõi, tìm kiếm và quản lý các lượt đặt phòng trên hệ thống.</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="booking-admin-btn booking-admin-light"
            onClick={loadBookings}
            disabled={loading}
          >
            <i className="fa-solid fa-rotate" /> Làm mới
          </button>
          <button
            className="booking-admin-btn booking-admin-primary"
            onClick={openCreate}
          >
            <i className="fa-solid fa-plus" /> Thêm đặt phòng
          </button>
        </div>
      </header>

      <section className="booking-admin-stats">
        <div className="booking-admin-stat">
          <span>Tổng lượt đặt phòng</span>
          <strong>{bookings.length}</strong>
        </div>
        <div className="booking-admin-stat">
          <span>Kết quả phù hợp</span>
          <strong>{filteredBookings.length}</strong>
        </div>
        <div className="booking-admin-stat">
          <span>Số khách trong trang</span>
          <strong>
            {visibleBookings.reduce(
              (sum, item) => sum + (Number(item.soLuongKhach) || 0),
              0,
            )}
          </strong>
        </div>
      </section>

      <section className="booking-admin-toolbar">
        <div className="booking-admin-search">
          <span>
            <i className="fa-solid fa-magnifying-glass" />
          </span>
          <input
            value={keyword}
            onChange={(event) => {
              setKeyword(event.target.value);
              setPage(1);
            }}
            placeholder="Tìm mã đặt phòng, mã phòng hoặc mã người dùng..."
          />
        </div>
        <select
          value={guestFilter}
          onChange={(event) => {
            setGuestFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">Tất cả số lượng khách</option>
          {[
            ...new Set(
              bookings
                .map((item) => Number(item.soLuongKhach))
                .filter((value) => Number.isFinite(value)),
            ),
          ]
            .sort((a, b) => a - b)
            .map((count) => (
              <option key={count} value={count}>
                {count} khách
              </option>
            ))}
        </select>
      </section>

      {error && (
        <div className="booking-admin-alert" role="alert">
          {error}
        </div>
      )}

      <section className="booking-admin-tablebox">
        <table className="booking-admin-table">
          <thead>
            <tr>
              <th>MÃ ĐẶT PHÒNG</th>
              <th>MÃ PHÒNG</th>
              <th>MÃ NGƯỜI DÙNG</th>
              <th>NGÀY ĐẾN</th>
              <th>NGÀY ĐI</th>
              <th>SỐ KHÁCH</th>
              <th>THAO TÁC</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="booking-admin-empty" colSpan="7">
                  Đang tải dữ liệu đặt phòng...
                </td>
              </tr>
            ) : visibleBookings.length === 0 ? (
              <tr>
                <td className="booking-admin-empty" colSpan="7">
                  Không tìm thấy đặt phòng phù hợp.
                </td>
              </tr>
            ) : (
              visibleBookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <span className="booking-admin-id">#{booking.id}</span>
                  </td>
                  <td>{booking.maPhong ?? "—"}</td>
                  <td>{booking.maNguoiDung ?? "—"}</td>
                  <td>{formatDate(booking.ngayDen)}</td>
                  <td>{formatDate(booking.ngayDi)}</td>
                  <td>
                    <span className="booking-admin-badge">
                      {booking.soLuongKhach ?? 0} khách
                    </span>
                  </td>
                  <td>
                    <div className="booking-admin-actions">
                      <button
                        className="booking-admin-action booking-admin-view"
                        onClick={() => setModal({ type: "detail", booking })}
                        title="Xem chi tiết"
                      >
                        <i className="fa-regular fa-eye" />
                      </button>
                      <button
                        className="booking-admin-action booking-admin-edit"
                        onClick={() => openEdit(booking)}
                        title="Chỉnh sửa"
                      >
                        <i className="fa-regular fa-pen-to-square" />
                      </button>
                      <button
                        className="booking-admin-action booking-admin-delete"
                        onClick={() => handleDelete(booking)}
                        title="Xóa"
                      >
                        <i className="fa-regular fa-trash-can" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {/* Pagination giống Users */}
      <footer className="booking-admin-footer">
        <span>
          Hiển thị{" "}
          <strong>
            {firstItem}–{lastItem}
          </strong>{" "}
          trong <strong>{filteredBookings.length}</strong> kết quả
        </span>
        <div className="booking-admin-pages">
          <button
            className="booking-admin-page"
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1 || loading}
          >
            ‹ Trước
          </button>

          {visiblePages.map((number, index) => {
            const prev = visiblePages[index - 1];
            const showEllipsis = index > 0 && number - prev > 1;
            return (
              <span key={number} style={{ display: "contents" }}>
                {showEllipsis && (
                  <span className="booking-admin-ellipsis">…</span>
                )}
                <button
                  className={`booking-admin-page ${
                    currentPage === number ? "active" : ""
                  }`}
                  onClick={() => setPage(number)}
                  disabled={loading || currentPage === number}
                >
                  {number}
                </button>
              </span>
            );
          })}

          <button
            className="booking-admin-page"
            onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages || loading}
          >
            Sau ›
          </button>
        </div>
      </footer>

      {modal && (
        <div
          className="booking-admin-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) setModal(null);
          }}
        >
          <section
            className="booking-admin-modal"
            role="dialog"
            aria-modal="true"
          >
            <div className="booking-admin-modal-head">
              <h2>
                {modal.type === "create"
                  ? "Thêm đặt phòng"
                  : modal.type === "edit"
                    ? `Chỉnh sửa đặt phòng #${modal.booking.id}`
                    : `Chi tiết đặt phòng #${modal.booking.id}`}
              </h2>
              <button
                className="booking-admin-close"
                onClick={() => setModal(null)}
                disabled={saving}
              >
                ×
              </button>
            </div>

            {modal.type === "detail" ? (
              <>
                <div className="booking-admin-detail">
                  <div>
                    <span>Mã đặt phòng</span>
                    <strong>#{modal.booking.id}</strong>
                  </div>
                  <div>
                    <span>Mã phòng</span>
                    <strong>{modal.booking.maPhong ?? "—"}</strong>
                  </div>
                  <div>
                    <span>Mã người dùng</span>
                    <strong>{modal.booking.maNguoiDung ?? "—"}</strong>
                  </div>
                  <div>
                    <span>Số lượng khách</span>
                    <strong>{modal.booking.soLuongKhach ?? "—"}</strong>
                  </div>
                  <div>
                    <span>Ngày đến</span>
                    <strong>{formatDate(modal.booking.ngayDen)}</strong>
                  </div>
                  <div>
                    <span>Ngày đi</span>
                    <strong>{formatDate(modal.booking.ngayDi)}</strong>
                  </div>
                </div>
                <div className="booking-admin-modal-actions">
                  <button
                    className="booking-admin-btn booking-admin-light"
                    onClick={() => setModal(null)}
                  >
                    Đóng
                  </button>
                </div>
              </>
            ) : (
              <form className="booking-admin-form" onSubmit={handleSave}>
                <div className="booking-admin-field">
                  <label htmlFor="booking-room">Mã phòng *</label>
                  <input
                    id="booking-room"
                    name="maPhong"
                    type="number"
                    min="1"
                    step="1"
                    value={form.maPhong}
                    onChange={handleFormChange}
                    required
                  />
                </div>
                <div className="booking-admin-field">
                  <label htmlFor="booking-user">Mã người dùng *</label>
                  <input
                    id="booking-user"
                    name="maNguoiDung"
                    type="number"
                    min="1"
                    step="1"
                    value={form.maNguoiDung}
                    onChange={handleFormChange}
                    required
                  />
                </div>
                <div className="booking-admin-field">
                  <label htmlFor="booking-checkin">Ngày đến *</label>
                  <input
                    id="booking-checkin"
                    name="ngayDen"
                    type="datetime-local"
                    value={form.ngayDen}
                    onChange={handleFormChange}
                    required
                  />
                </div>
                <div className="booking-admin-field">
                  <label htmlFor="booking-checkout">Ngày đi *</label>
                  <input
                    id="booking-checkout"
                    name="ngayDi"
                    type="datetime-local"
                    value={form.ngayDi}
                    onChange={handleFormChange}
                    required
                  />
                </div>
                <div className="booking-admin-field full">
                  <label htmlFor="booking-guests">Số lượng khách *</label>
                  <input
                    id="booking-guests"
                    name="soLuongKhach"
                    type="number"
                    min="1"
                    step="1"
                    value={form.soLuongKhach}
                    onChange={handleFormChange}
                    required
                  />
                </div>
                {formError && (
                  <div className="booking-admin-form-error" role="alert">
                    {formError}
                  </div>
                )}
                <div className="booking-admin-modal-actions">
                  <button
                    type="button"
                    className="booking-admin-btn booking-admin-light"
                    onClick={() => setModal(null)}
                    disabled={saving}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="booking-admin-btn booking-admin-primary"
                    disabled={saving}
                  >
                    {saving ? "Đang lưu..." : "Lưu thông tin"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
