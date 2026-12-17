import { useCallback, useEffect, useMemo, useState } from "react";
import { userAPI, getUserList, getErrorMessage } from "../../api/userAPI";
import UserForm from "./UserForm";
import UserDetail from "./UserDetail";

const PAGE_SIZE = 8;
const formatBirthday = (value) => {
  if (!value) return "—";
  const raw = String(value).slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [year, month, day] = raw.split("-");
    return `${day}/${month}/${year}`;
  }
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) return raw;
  return raw;
};
const getId = (u) => u?.id ?? u?.maNguoiDung ?? u?._id;
const getName = (u) =>
  u?.name ?? u?.hoTen ?? u?.tenNguoiDung ?? u?.fullName ?? "Chưa cập nhật";
const getEmail = (u) => u?.email ?? u?.taiKhoan ?? "—";
const getPhone = (u) => u?.phone ?? u?.soDienThoai ?? "—";
const getRole = (u) => u?.role ?? u?.loaiNguoiDung ?? "USER";
const getAvatar = (u) => u?.avatar ?? u?.hinhAnh ?? u?.image ?? "";

const USER_PAGE_CSS = `
.um-page{padding:30px 32px 42px;color:#252a34;background:#f7f8fa;min-height:100%;font-family:inherit}
.um-page *{box-sizing:border-box}.um-page-heading{display:flex;justify-content:space-between;align-items:center;gap:18px;margin-bottom:24px}
.um-breadcrumb{font-size:10px;font-weight:800;letter-spacing:1px;color:#9aa1ac;margin-bottom:9px}.um-breadcrumb span{padding:0 7px;color:#d0d3d9}
.um-page-heading h1{font-size:25px;margin:0 0 7px;color:#242a35}.um-page-heading p,.um-panel-heading p{font-size:12px;color:#8a919d;margin:0}
.um-btn{border:0;border-radius:8px;padding:10px 14px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;transition:.18s}
.um-btn:disabled{opacity:.55;cursor:not-allowed}.um-btn-primary{background:#ff385c;color:#fff}.um-btn-primary:hover{background:#e92f51}.um-btn-light{background:#f4f5f7;color:#59616e;border:1px solid #e9ebef}.um-btn-light:hover{background:#eceef2}
.um-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin-bottom:20px}.um-stat-card{background:#fff;border:1px solid #edf0f3;border-radius:12px;padding:17px;display:flex;align-items:center;gap:13px;box-shadow:0 2px 8px #1d29390a}
.um-stat-icon{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;font-size:16px}.um-icon-blue{background:#edf4ff;color:#4777c4}.um-icon-green{background:#eaf8f0;color:#26945d}.um-icon-orange{background:#fff3e8;color:#dc8738}
.um-stat-card span{display:block;font-size:11px;color:#8d95a1;margin-bottom:5px}.um-stat-card strong{font-size:21px;color:#2e3540}
.um-panel{background:#fff;border:1px solid #edf0f3;border-radius:12px;overflow:hidden;box-shadow:0 3px 12px #1d293908}.um-panel-heading{padding:19px 22px;display:flex;justify-content:space-between;align-items:center;gap:12px}.um-panel-heading h2{font-size:15px;margin:0 0 5px;color:#303743}
.um-toolbar{padding:0 22px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px}.um-search{height:38px;max-width:380px;width:100%;display:flex;align-items:center;gap:9px;border:1px solid #e7eaf0;border-radius:8px;padding:0 11px;color:#9aa1ac}.um-search:focus-within{border-color:#ff8296;box-shadow:0 0 0 3px #ff385c12}.um-search input{border:0;outline:0;flex:1;min-width:0;font:inherit;font-size:12px;color:#343943;background:transparent}.um-search kbd{font-size:10px;border:1px solid #e7e9ee;border-radius:4px;padding:2px 5px;color:#a1a6af}.um-result-count{font-size:11px;color:#8b919b;white-space:nowrap}
.um-alert{margin:0 22px 14px;padding:10px 12px;border-radius:8px;display:flex;align-items:center;gap:9px;font-size:12px}.um-alert button{margin-left:auto;border:0;background:none;font-size:18px;cursor:pointer;color:inherit}.um-alert-success{background:#edf9f2;color:#237c50}.um-alert-error{background:#fff0f1;color:#c83b4c}
.um-table-wrap{overflow-x:auto}.um-table{width:100%;border-collapse:collapse;min-width:760px}.um-table th{padding:12px 15px;text-align:left;background:#fafbfc;color:#969ca6;font-size:10px;letter-spacing:.55px;font-weight:800;border-top:1px solid #f0f1f4;border-bottom:1px solid #f0f1f4}.um-table th:first-child,.um-table td:first-child{padding-left:22px}.um-table td{padding:12px 15px;border-bottom:1px solid #f0f1f4;color:#626a75;font-size:12px;white-space:nowrap}.um-table tbody tr:hover{background:#fdfdfe}
.um-person{display:flex;align-items:center;gap:10px;min-width:205px}.um-person-avatar{width:36px;height:36px;flex:none;border-radius:50%;background:#fff0f2;color:#e33c5a;display:grid;place-items:center;font-size:13px;font-weight:800;overflow:hidden}.um-person-avatar img,.um-avatar-preview img,.um-detail-avatar img{width:100%;height:100%;object-fit:cover}.um-person strong{display:block;color:#303640;font-size:12px;font-weight:700;margin-bottom:4px}.um-person span{display:block;color:#969ca6;font-size:11px}
.um-role{display:inline-flex;padding:5px 9px;border-radius:20px;font-size:10px;font-weight:800;letter-spacing:.3px}.um-role-admin{background:#fff0f2;color:#df3653}.um-role-user{background:#edf4ff;color:#4777c4}.um-actions-head{text-align:right!important;padding-right:22px!important}.um-row-actions{display:flex;justify-content:flex-end;gap:5px}.um-row-actions button{width:30px;height:30px;border:1px solid #eceef2;border-radius:7px;background:#fff;color:#78808c;cursor:pointer}.um-row-actions button:hover{color:#ff385c;border-color:#ffc4ce;background:#fff8f9}.um-row-actions .um-delete-action:hover{color:#d93446;border-color:#f5b9bf;background:#fff5f5}
.um-empty{min-height:175px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#9ba1ab;font-size:12px}.um-empty>i{font-size:24px;color:#c2c7cf}.um-empty strong{font-size:13px;color:#5c6470}.um-pagination{display:flex;align-items:center;justify-content:space-between;padding:14px 22px;color:#969ca6;font-size:11px;gap:12px}.um-pagination strong{color:#555d68}.um-pagination>div{display:flex;align-items:center;gap:9px}.um-pagination button{background:#fff;border:1px solid #e8eaf0;border-radius:7px;padding:7px 10px;color:#616975;font-size:11px;cursor:pointer}.um-pagination button:disabled{opacity:.4;cursor:not-allowed}.um-page-number{font-weight:700;color:#505762}.um-pagination button.um-page-active{background:#ff385c;border-color:#ff385c;color:#fff;font-weight:800}
.um-modal-backdrop{position:fixed;inset:0;z-index:1000;background:#15192370;display:flex;align-items:center;justify-content:center;padding:18px;overflow-y:auto}.um-modal{width:min(650px,100%);max-height:calc(100vh - 36px);overflow-y:auto;background:#fff;border-radius:14px;box-shadow:0 25px 80px #10182840;padding:22px}.um-modal-head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #eff0f3;padding-bottom:15px;margin-bottom:17px}.um-eyebrow{font-size:9px;letter-spacing:1px;font-weight:800;color:#ff385c}.um-modal-head h2{font-size:19px;margin:6px 0 0;color:#272c35}.um-icon-btn{width:31px;height:31px;border:0;border-radius:8px;background:#f4f5f7;color:#606875;font-size:21px;cursor:pointer}.um-form{display:flex;flex-direction:column;gap:17px}.um-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}.um-field{display:flex;flex-direction:column;gap:6px;font-size:11px;font-weight:700;color:#4c535e}.um-field input,.um-field select{height:39px;border:1px solid #e5e8ed;border-radius:8px;padding:0 10px;outline:0;font:inherit;font-size:12px;color:#333b46;background:#fff}.um-field input:focus,.um-field select:focus{border-color:#ff8296;box-shadow:0 0 0 3px #ff385c12}.um-error{font-weight:500;color:#d9364e;font-size:10px}.um-modal-actions{display:flex;justify-content:flex-end;gap:9px;padding-top:8px}.um-detail-profile{display:flex;align-items:center;gap:13px;padding:4px 0 18px}.um-detail-avatar{width:56px;height:56px;border-radius:50%;background:#fff0f2;color:#e33c5a;display:grid;place-items:center;font-size:19px;overflow:hidden}.um-detail-profile h3{font-size:15px;margin:0 0 5px}.um-detail-profile span{font-size:12px;color:#9097a1}.um-detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 15px;border-top:1px solid #eff0f3}.um-detail-grid>div{padding:12px 0;border-bottom:1px solid #eff0f3}.um-detail-grid small{display:block;color:#9299a3;font-size:10px;margin-bottom:5px}.um-detail-grid strong{font-size:12px;color:#3d444e}.um-spin{animation:um-spin .8s linear infinite}@keyframes um-spin{to{transform:rotate(360deg)}}.um-loader{width:18px;height:18px;border:2px solid #eceef2;border-top-color:#ff385c;border-radius:50%;animation:um-spin .7s linear infinite}

/* ================================
   RESPONSIVE TABLET - IPAD
================================ */
@media (max-width: 1024px) {
  .um-page {
    padding: 24px 20px 34px;
  }

  .um-page-heading {
    gap: 14px;
  }

  .um-stats {
    gap: 12px;
  }

  .um-stat-card {
    padding: 14px;
    gap: 10px;
  }

  .um-stat-icon {
    width: 36px;
    height: 36px;
    flex-shrink: 0;
  }

  .um-table th,
  .um-table td {
    padding: 11px 12px;
  }

  .um-table-wrap {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
  }

  .um-table {
    min-width: 760px;
  }
}

/* IPAD PORTRAIT / TABLET */
@media (max-width: 850px) {
  .um-page {
    padding: 22px 16px 30px;
  }

  .um-page-heading {
    align-items: flex-start;
  }

  .um-page-heading h1 {
    font-size: 23px;
  }

  .um-stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .um-stat-card {
    padding: 12px;
  }

  .um-stat-card strong {
    font-size: 19px;
  }

  .um-panel-heading {
    padding: 17px 16px;
  }

  .um-toolbar {
    padding: 0 16px 14px;
  }

  .um-search {
    max-width: none;
  }

  .um-alert {
    margin-left: 16px;
    margin-right: 16px;
  }

  .um-pagination {
    padding: 13px 16px;
    flex-wrap: wrap;
  }

  .um-modal {
    width: min(620px, 100%);
  }
}

/* ================================
   RESPONSIVE MOBILE - IPHONE
================================ */
@media (max-width: 620px) {
  .um-page {
    width: 100%;
    min-width: 0;
    padding: 20px 12px 28px;
    overflow-x: hidden;
  }

  /* Tiêu đề */
  .um-page-heading {
    align-items: stretch;
    flex-direction: column;
    gap: 14px;
    margin-bottom: 18px;
  }

  .um-page-heading h1 {
    font-size: 22px;
    line-height: 1.35;
  }

  .um-page-heading p {
    font-size: 12px;
    line-height: 1.6;
  }

  .um-page-heading > .um-btn {
    width: 100%;
    min-height: 42px;
  }

  /* Thẻ thống kê */
  .um-stats {
    grid-template-columns: 1fr;
    gap: 10px;
    margin-bottom: 16px;
  }

  .um-stat-card {
    padding: 13px 14px;
    min-height: 68px;
  }

  .um-stat-icon {
    width: 39px;
    height: 39px;
  }

  .um-stat-card strong {
    font-size: 19px;
  }

  /* Khu vực bảng */
  .um-panel {
    border-radius: 10px;
  }

  .um-panel-heading {
    padding: 15px 13px;
    align-items: flex-start;
    flex-direction: column;
    gap: 5px;
  }

  .um-panel-heading h2 {
    font-size: 14px;
  }

  .um-toolbar {
    padding: 0 13px 13px;
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .um-search {
    width: 100%;
    max-width: none;
    height: 42px;
  }

  .um-search input {
    font-size: 13px;
  }

  .um-search kbd {
    display: none;
  }

  .um-result-count {
    font-size: 11px;
    white-space: normal;
  }

  /* Bảng cho phép vuốt ngang */
  .um-table-wrap {
    width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
  }

  .um-table {
    min-width: 760px;
  }

  .um-table th {
    padding: 12px 11px;
    font-size: 10px;
    white-space: nowrap;
  }

  .um-table td {
    padding: 11px;
    font-size: 11px;
    white-space: nowrap;
  }

  .um-table th:first-child,
  .um-table td:first-child {
    padding-left: 13px;
  }

  .um-person {
    min-width: 190px;
  }

  .um-person-avatar {
    width: 34px;
    height: 34px;
  }

  .um-row-actions {
    gap: 6px;
  }

  .um-row-actions button {
    width: 34px;
    height: 34px;
  }

  /* Thông báo */
  .um-alert {
    margin-left: 13px;
    margin-right: 13px;
    align-items: flex-start;
    line-height: 1.5;
  }

  /* Phân trang */
  .um-pagination {
    padding: 13px;
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .um-pagination > span {
    line-height: 1.5;
  }

  .um-pagination > div {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px;
  }

  .um-pagination button {
    min-width: 34px;
    min-height: 34px;
    padding: 7px 9px;
  }

  /* Form và chi tiết */
  .um-modal-backdrop {
    align-items: flex-start;
    padding: 12px;
    padding-top: max(12px, env(safe-area-inset-top));
    padding-bottom: max(12px, env(safe-area-inset-bottom));
  }

  .um-modal {
    width: 100%;
    max-width: 100%;
    max-height: calc(100dvh - 24px);
    padding: 16px 14px;
    border-radius: 12px;
    margin: auto 0;
  }

  .um-modal-head h2 {
    font-size: 17px;
  }

  .um-form {
    gap: 14px;
  }

  .um-form-grid,
  .um-detail-grid {
    grid-template-columns: 1fr;
  }

  .um-field input,
  .um-field select {
    width: 100%;
    min-height: 42px;
    font-size: 14px;
  }

  .um-modal-actions {
    flex-direction: column-reverse;
    gap: 8px;
  }

  .um-modal-actions .um-btn {
    width: 100%;
    min-height: 42px;
  }

  .um-detail-profile {
    align-items: center;
    gap: 11px;
  }

  .um-detail-avatar {
    width: 50px;
    height: 50px;
    flex-shrink: 0;
  }
}

/* ================================
   IPHONE MÀN HÌNH NHỎ
================================ */
@media (max-width: 390px) {
  .um-page {
    padding: 17px 10px 24px;
  }

  .um-page-heading h1 {
    font-size: 20px;
  }

  .um-stat-card {
    padding: 11px;
  }

  .um-panel-heading {
    padding: 13px 11px;
  }

  .um-toolbar {
    padding-left: 11px;
    padding-right: 11px;
  }

  .um-pagination {
    padding: 11px;
  }

  .um-pagination > div {
    gap: 4px;
  }

  .um-pagination button {
    min-width: 31px;
    padding: 6px 7px;
    font-size: 10px;
  }

  .um-modal {
    padding: 14px 12px;
  }
}

/* Thiết bị cảm ứng */
@media (hover: none) and (pointer: coarse) {
  .um-btn,
  .um-row-actions button,
  .um-pagination button,
  .um-icon-btn {
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }

  .um-row-actions button {
    min-width: 36px;
    min-height: 36px;
  }
}

`;

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formUser, setFormUser] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [detailUser, setDetailUser] = useState(null);

  // Tải toàn bộ danh sách từ API thật một lần. Tìm kiếm ở phía giao diện
  // giúp tìm được cả email đầy đủ, một phần email như "gmail.com" và tên.
  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await userAPI.getAll();
      const list = getUserList(response);
      setUsers(list);
    } catch (err) {
      setError(String(getErrorMessage(err)));
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadUsers();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadUsers]);

  const normalizedKeyword = keyword.trim().toLocaleLowerCase("vi");
  const filteredUsers = useMemo(() => {
    if (!normalizedKeyword) return users;
    return users.filter((user) => {
      const searchable = [
        getName(user),
        getEmail(user),
        getPhone(user),
        getRole(user),
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("vi");
      return searchable.includes(normalizedKeyword);
    });
  }, [users, normalizedKeyword]);

  const total = filteredUsers.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageUsers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredUsers.slice(start, start + PAGE_SIZE);
  }, [filteredUsers, safePage]);
  const rangeStart = total === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, total);
  const adminCount = useMemo(
    () =>
      filteredUsers.filter((u) => String(getRole(u)).toUpperCase() === "ADMIN")
        .length,
    [filteredUsers],
  );

  const openCreate = () => {
    setFormUser(null);
    setFormOpen(true);
  };
  const openEdit = (user) => {
    setFormUser(user);
    setFormOpen(true);
  };

  const handleSave = async (values) => {
    setSubmitting(true);
    setNotice("");
    try {
      if (formUser) {
        const id = getId(formUser);
        const payload = {
          id: Number(id),
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          birthday: values.birthday,
          gender: values.gender === true || values.gender === "true",
          role: values.role,
        };
        await userAPI.update(id, payload);
        setNotice("Cập nhật người dùng thành công.");
      } else {
        const payload = {
          id: 0,
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
          phone: values.phone.trim(),
          birthday: values.birthday,
          gender: values.gender === true || values.gender === "true",
          role: values.role,
        };
        await userAPI.create(payload);
        setNotice("Thêm người dùng thành công.");
      }
      setFormOpen(false);
      if (!formUser) setPage(1);
      await loadUsers();
    } catch (err) {
      setError(String(getErrorMessage(err)));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (user) => {
    const id = getId(user);
    if (id == null)
      return setError("Không tìm thấy ID người dùng nên không thể xóa.");
    if (
      !window.confirm(
        `Bạn có chắc muốn xóa tài khoản “${getName(user)}” (ID: ${id}) không?`,
      )
    )
      return;
    setError("");
    setNotice("");
    try {
      await userAPI.remove(id);
      setNotice("Xóa người dùng thành công.");
      await loadUsers();
      if (page > 1 && pageUsers.length === 1) setPage((current) => current - 1);
    } catch (err) {
      setError(String(getErrorMessage(err)));
    }
  };

  const handleRefresh = () => loadUsers();

  return (
    <>
      <style>{USER_PAGE_CSS}</style>
      <main className="um-page">
        <div className="um-page-heading">
          <div>
            <div className="um-breadcrumb">
              ADMIN <span>/</span> QUẢN LÝ
            </div>
            <h1>Quản lý người dùng</h1>
            <p>Quản lý tài khoản, phân quyền và thông tin thành viên Airbnb.</p>
          </div>
          <button className="um-btn um-btn-primary" onClick={openCreate}>
            <i className="fa-solid fa-plus" /> Thêm người dùng
          </button>
        </div>

        <div className="um-stats">
          <article className="um-stat-card">
            <div className="um-stat-icon um-icon-blue">
              <i className="fa-solid fa-users" />
            </div>
            <div>
              <span>Người dùng phù hợp</span>
              <strong>{loading ? "—" : filteredUsers.length}</strong>
            </div>
          </article>
          <article className="um-stat-card">
            <div className="um-stat-icon um-icon-green">
              <i className="fa-solid fa-user-shield" />
            </div>
            <div>
              <span>Quản trị viên phù hợp</span>
              <strong>{loading ? "—" : adminCount}</strong>
            </div>
          </article>
          <article className="um-stat-card">
            <div className="um-stat-icon um-icon-orange">
              <i className="fa-solid fa-address-card" />
            </div>
            <div>
              <span>Tổng tài khoản</span>
              <strong>{loading ? "—" : users.length}</strong>
            </div>
          </article>
        </div>

        <section className="um-panel">
          <div className="um-panel-heading">
            <div>
              <h2>Danh sách tài khoản</h2>
              <p>Tìm kiếm, xem và cập nhật thông tin người dùng.</p>
            </div>
            <button
              className="um-btn um-btn-light"
              onClick={handleRefresh}
              disabled={loading}
            >
              <i className={`fa-solid fa-rotate ${loading ? "um-spin" : ""}`} />{" "}
              Làm mới
            </button>
          </div>
          <div className="um-toolbar">
            <label className="um-search">
              <i className="fa-solid fa-magnifying-glass" />
              <input
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPage(1);
                }}
                placeholder="Tìm tên, email (ví dụ: gmail.com), số điện thoại..."
              />
              <kbd>⌘ K</kbd>
            </label>
            <span className="um-result-count">{total} kết quả</span>
          </div>
          {notice && (
            <div className="um-alert um-alert-success">
              <i className="fa-solid fa-circle-check" />
              {notice}
              <button onClick={() => setNotice("")} aria-label="Đóng">
                ×
              </button>
            </div>
          )}
          {error && (
            <div className="um-alert um-alert-error">
              <i className="fa-solid fa-circle-exclamation" />
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Đóng">
                ×
              </button>
            </div>
          )}

          <div className="um-table-wrap">
            <table className="um-table">
              <thead>
                <tr>
                  <th>NGƯỜI DÙNG</th>
                  <th>SỐ ĐIỆN THOẠI</th>
                  <th>VAI TRÒ</th>
                  <th>GIỚI TÍNH</th>
                  <th>NGÀY SINH</th>
                  <th className="um-actions-head">THAO TÁC</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6">
                      <div className="um-empty">
                        <span className="um-loader" />
                        Đang tải danh sách người dùng...
                      </div>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="6">
                      <div className="um-empty">
                        <i className="fa-regular fa-folder-open" />
                        <strong>Không tìm thấy người dùng</strong>
                        <span>Thử thay đổi từ khóa hoặc làm mới dữ liệu.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pageUsers.map((user, index) => {
                    const role = String(getRole(user)).toUpperCase();
                    return (
                      <tr key={getId(user) ?? `${getEmail(user)}-${index}`}>
                        <td>
                          <div className="um-person">
                            <div className="um-person-avatar">
                              {getAvatar(user) ? (
                                <img src={getAvatar(user)} alt="" />
                              ) : (
                                getName(user).charAt(0).toUpperCase()
                              )}
                            </div>
                            <div>
                              <strong>{getName(user)}</strong>
                              <span>{getEmail(user)}</span>
                            </div>
                          </div>
                        </td>
                        <td>{getPhone(user)}</td>
                        <td>
                          <span
                            className={`um-role ${role === "ADMIN" ? "um-role-admin" : "um-role-user"}`}
                          >
                            {role}
                          </span>
                        </td>
                        <td>
                          {typeof user.gender === "boolean"
                            ? user.gender
                              ? "Nam"
                              : "Nữ"
                            : "—"}
                        </td>
                        <td>{formatBirthday(user.birthday)}</td>
                        <td>
                          <div className="um-row-actions">
                            <button
                              title="Xem chi tiết"
                              onClick={() => setDetailUser(user)}
                            >
                              <i className="fa-regular fa-eye" />
                            </button>
                            <button
                              title="Chỉnh sửa"
                              onClick={() => openEdit(user)}
                            >
                              <i className="fa-regular fa-pen-to-square" />
                            </button>
                            <button
                              title="Xóa"
                              className="um-delete-action"
                              onClick={() => handleDelete(user)}
                            >
                              <i className="fa-regular fa-trash-can" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <footer className="um-pagination">
            <span>
              Hiển thị{" "}
              <strong>
                {rangeStart}–{rangeEnd}
              </strong>{" "}
              trong <strong>{total}</strong> người dùng
            </span>
            <div>
              <button
                disabled={safePage <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <i className="fa-solid fa-chevron-left" /> Trước
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1)
                .filter(
                  (pageNumber) =>
                    pageNumber === 1 ||
                    pageNumber === totalPages ||
                    Math.abs(pageNumber - safePage) <= 1,
                )
                .map((pageNumber, index, pages) => (
                  <span key={pageNumber} style={{ display: "contents" }}>
                    {index > 0 && pageNumber - pages[index - 1] > 1 && (
                      <span className="um-page-number">…</span>
                    )}
                    <button
                      className={
                        pageNumber === safePage ? "um-page-active" : ""
                      }
                      disabled={loading || pageNumber === safePage}
                      onClick={() => setPage(pageNumber)}
                      aria-label={`Trang ${pageNumber}`}
                    >
                      {pageNumber}
                    </button>
                  </span>
                ))}
              <button
                disabled={safePage >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Sau <i className="fa-solid fa-chevron-right" />
              </button>
            </div>
          </footer>
        </section>

        {formOpen && (
          <UserForm
            user={formUser}
            onSubmit={handleSave}
            onClose={() => !submitting && setFormOpen(false)}
            submitting={submitting}
          />
        )}
        {detailUser && (
          <UserDetail user={detailUser} onClose={() => setDetailUser(null)} />
        )}
      </main>
    </>
  );
}
