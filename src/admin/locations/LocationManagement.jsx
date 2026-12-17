import { useCallback, useEffect, useMemo, useState } from "react";
import {
  locationAPI,
  getLocationList,
  getLocationError,
} from "../../api/locationAPI";
import LocationForm from "./LocationForm";
import LocationDetail from "./LocationDetail";

const PAGE_SIZE = 8;

const getLocationId = (item) => item?.id ?? item?.maViTri ?? item?._id;

const LOCATION_CSS = `
.lm-page {
  min-height: 100%;
  padding: 30px 32px 42px;
  color: #252a34;
  background: #f7f8fa;
  font-family: inherit;
}
.lm-page * { box-sizing: border-box; }

.lm-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
  margin-bottom: 24px;
}
.lm-breadcrumb {
  margin-bottom: 9px;
  color: #9aa1ac;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1px;
}
.lm-breadcrumb span { padding: 0 7px; color: #d0d3d9; }
.lm-heading h1 {
  margin: 0 0 7px;
  color: #242a35;
  font-size: 25px;
}
.lm-heading p {
  margin: 0;
  color: #8a919d;
  font-size: 12px;
}
.lm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 14px;
  border: 0;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: .18s;
}
.lm-btn:disabled { opacity: .55; cursor: not-allowed; }
.lm-btn-primary { color: #fff; background: #ff385c; }
.lm-btn-primary:hover { background: #e92f51; }
.lm-btn-light {
  color: #59616e;
  background: #f4f5f7;
  border: 1px solid #e9ebef;
}
.lm-btn-light:hover { background: #eceef2; }

.lm-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}
.lm-stat {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 17px;
  background: #fff;
  border: 1px solid #edf0f3;
  border-radius: 12px;
  box-shadow: 0 2px 8px #1d29390a;
}
.lm-stat-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 10px;
  font-size: 16px;
}
.lm-blue { color: #4777c4; background: #edf4ff; }
.lm-green { color: #26945d; background: #eaf8f0; }
.lm-orange { color: #dc8738; background: #fff3e8; }
.lm-stat span {
  display: block;
  margin-bottom: 5px;
  color: #8d95a1;
  font-size: 11px;
}
.lm-stat strong { color: #2e3540; font-size: 21px; }

.lm-panel {
  overflow: hidden;
  background: #fff;
  border: 1px solid #edf0f3;
  border-radius: 12px;
  box-shadow: 0 3px 12px #1d293908;
}
.lm-panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 19px 22px;
}
.lm-panel-heading h2 {
  margin: 0 0 5px;
  color: #303743;
  font-size: 15px;
}
.lm-panel-heading p { margin: 0; color: #8a919d; font-size: 12px; }

.lm-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 22px 16px;
}
.lm-search {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  max-width: 430px;
  height: 38px;
  padding: 0 11px;
  color: #9aa1ac;
  border: 1px solid #e7eaf0;
  border-radius: 8px;
}
.lm-search:focus-within {
  border-color: #ff8296;
  box-shadow: 0 0 0 3px #ff385c12;
}
.lm-search input {
  flex: 1;
  min-width: 0;
  color: #343943;
  background: transparent;
  border: 0;
  outline: 0;
  font: inherit;
  font-size: 12px;
}
.lm-count { color: #8b919b; font-size: 11px; white-space: nowrap; }

.lm-alert {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0 22px 14px;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 12px;
}
.lm-alert button {
  margin-left: auto;
  color: inherit;
  background: none;
  border: 0;
  font-size: 18px;
  cursor: pointer;
}
.lm-success { color: #237c50; background: #edf9f2; }
.lm-error { color: #c83b4c; background: #fff0f1; }

.lm-table-wrap { overflow-x: auto; }
.lm-table {
  width: 100%;
  min-width: 760px;
  border-collapse: collapse;
}
.lm-table th {
  padding: 12px 15px;
  color: #969ca6;
  background: #fafbfc;
  border-top: 1px solid #f0f1f4;
  border-bottom: 1px solid #f0f1f4;
  text-align: left;
  font-size: 10px;
  letter-spacing: .55px;
  font-weight: 800;
}
.lm-table th:first-child,
.lm-table td:first-child { padding-left: 22px; }
.lm-table td {
  padding: 12px 15px;
  color: #626a75;
  border-bottom: 1px solid #f0f1f4;
  font-size: 12px;
  white-space: nowrap;
}
.lm-table tbody tr:hover { background: #fdfdfe; }
.lm-location {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 205px;
}
.lm-image {
  width: 43px;
  height: 43px;
  flex: none;
  overflow: hidden;
  display: grid;
  place-items: center;
  color: #e33c5a;
  background: #fff0f2;
  border-radius: 9px;
}
.lm-image img { width: 100%; height: 100%; object-fit: cover; }
.lm-location strong {
  display: block;
  margin-bottom: 4px;
  color: #303640;
  font-size: 12px;
}
.lm-location span { color: #969ca6; font-size: 11px; }
.lm-id {
  display: inline-flex;
  padding: 5px 8px;
  color: #4777c4;
  background: #edf4ff;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 800;
}
.lm-country {
  display: inline-flex;
  padding: 5px 9px;
  color: #26945d;
  background: #eaf8f0;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
}
.lm-actions-head { text-align: right !important; padding-right: 22px !important; }
.lm-actions { display: flex; justify-content: flex-end; gap: 5px; }
.lm-actions button {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  color: #78808c;
  background: #fff;
  border: 1px solid #eceef2;
  border-radius: 7px;
  cursor: pointer;
}
.lm-actions button:hover {
  color: #ff385c;
  border-color: #ffc4ce;
  background: #fff8f9;
}
.lm-actions .lm-delete:hover {
  color: #d93446;
  border-color: #f5b9bf;
  background: #fff5f5;
}
.lm-actions button:disabled { opacity: .45; cursor: not-allowed; }

.lm-empty {
  display: flex;
  min-height: 175px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #9ba1ab;
  font-size: 12px;
}
.lm-empty i { color: #c2c7cf; font-size: 24px; }
.lm-empty strong { color: #5c6470; font-size: 13px; }
.lm-loader {
  width: 18px;
  height: 18px;
  border: 2px solid #eceef2;
  border-top-color: #ff385c;
  border-radius: 50%;
  animation: lm-spin .7s linear infinite;
}
@keyframes lm-spin { to { transform: rotate(360deg); } }

.lm-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 22px;
  color: #969ca6;
  font-size: 11px;
}
.lm-pagination strong { color: #555d68; }
.lm-pagination-controls { display: flex; align-items: center; gap: 8px; }
.lm-pagination button {
  padding: 7px 10px;
  color: #616975;
  background: #fff;
  border: 1px solid #e8eaf0;
  border-radius: 7px;
  font-size: 11px;
  cursor: pointer;
}
.lm-pagination button:disabled { opacity: .4; cursor: not-allowed; }
.lm-pagination button.lm-active {
  color: #fff;
  background: #ff385c;
  border-color: #ff385c;
  font-weight: 800;
}

.lm-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  overflow-y: auto;
  background: #15192370;
}
.lm-modal {
  width: min(620px, 100%);
  max-height: calc(100vh - 36px);
  overflow-y: auto;
  padding: 22px;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 25px 80px #10182840;
}
.lm-modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding-bottom: 15px;
  margin-bottom: 17px;
  border-bottom: 1px solid #eff0f3;
}
.lm-eyebrow {
  color: #ff385c;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
}
.lm-modal-head h2 { margin: 6px 0 0; color: #272c35; font-size: 19px; }
.lm-close {
  width: 31px;
  height: 31px;
  color: #606875;
  background: #f4f5f7;
  border: 0;
  border-radius: 8px;
  font-size: 21px;
  cursor: pointer;
}

.lm-form { display: flex; flex-direction: column; gap: 15px; }
.lm-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 13px; }
.lm-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: #4c535e;
  font-size: 11px;
  font-weight: 700;
}
.lm-field input {
  width: 100%;
  height: 39px;
  padding: 0 10px;
  color: #333b46;
  background: #fff;
  border: 1px solid #e5e8ed;
  border-radius: 8px;
  outline: 0;
  font: inherit;
  font-size: 12px;
}
.lm-field input:focus {
  border-color: #ff8296;
  box-shadow: 0 0 0 3px #ff385c12;
}
.lm-upload {
  padding: 13px;
  background: #fafbfc;
  border: 1px dashed #dfe3e9;
  border-radius: 8px;
}
.lm-upload input { width: 100%; font-size: 12px; }
.lm-upload small { display: block; margin-top: 8px; color: #9299a3; font-weight: 400; }
.lm-preview { margin-top: 12px; }
.lm-preview img {
  display: block;
  width: 100%;
  max-height: 210px;
  object-fit: cover;
  border-radius: 8px;
}
.lm-preview button {
  margin-top: 8px;
  padding: 6px 9px;
  color: #59616e;
  background: #f4f5f7;
  border: 0;
  border-radius: 6px;
  font-size: 11px;
  cursor: pointer;
}
.lm-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 9px;
  padding-top: 5px;
}
.lm-detail-image { margin-bottom: 18px; }
.lm-detail-image img {
  width: 100%;
  max-height: 270px;
  object-fit: cover;
  border-radius: 10px;
}
.lm-detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 15px;
  margin-bottom: 20px;
  border-top: 1px solid #eff0f3;
}
.lm-detail-grid > div {
  padding: 12px 0;
  overflow-wrap: anywhere;
  border-bottom: 1px solid #eff0f3;
}
.lm-detail-grid small {
  display: block;
  margin-bottom: 5px;
  color: #9299a3;
  font-size: 10px;
}
.lm-detail-grid strong { color: #3d444e; font-size: 12px; }

@media(max-width:850px) {
  .lm-page { padding: 24px 18px 34px; }
  .lm-stats { gap: 10px; }
  .lm-stat { padding: 14px; }
}
@media(max-width:620px) {
  .lm-page { padding: 20px 12px 28px; }
  .lm-heading { align-items: flex-start; flex-direction: column; }
  .lm-heading h1 { font-size: 22px; }
  .lm-heading > .lm-btn { width: 100%; }
  .lm-stats { grid-template-columns: 1fr; }
  .lm-panel-heading { align-items: flex-start; padding: 16px 13px; }
  .lm-toolbar { padding: 0 13px 13px; }
  .lm-alert { margin-left: 13px; margin-right: 13px; }
  .lm-table th:first-child, .lm-table td:first-child { padding-left: 13px; }
  .lm-pagination { align-items: flex-start; flex-direction: column; padding: 12px 13px; }
  .lm-form-grid, .lm-detail-grid { grid-template-columns: 1fr; }
  .lm-modal { padding: 17px; }
}
`;

export default function LocationManagement() {
  const [locations, setLocations] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [formLocation, setFormLocation] = useState(null);
  const [detailLocation, setDetailLocation] = useState(null);

  const loadLocations = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await locationAPI.getAll();
      setLocations(getLocationList(response));
    } catch (err) {
      setError(String(getLocationError(err)));
      setLocations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  const normalizedKeyword = keyword.trim().toLocaleLowerCase("vi");

  const filteredLocations = useMemo(() => {
    if (!normalizedKeyword) return locations;

    return locations.filter((location) => {
      const searchable = [
        location.tenViTri,
        location.tinhThanh,
        location.quocGia,
        getLocationId(location),
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("vi");

      return searchable.includes(normalizedKeyword);
    });
  }, [locations, normalizedKeyword]);

  const total = filteredLocations.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pageLocations = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredLocations.slice(start, start + PAGE_SIZE);
  }, [filteredLocations, safePage]);

  const provinceCount = useMemo(
    () => new Set(locations.map((item) => item.tinhThanh).filter(Boolean)).size,
    [locations],
  );

  const countryCount = useMemo(
    () => new Set(locations.map((item) => item.quocGia).filter(Boolean)).size,
    [locations],
  );

  const rangeStart = total === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, total);

  const openCreate = () => {
    setFormLocation(null);
    setFormOpen(true);
  };

  const openEdit = (location) => {
    setFormLocation(location);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setFormLocation(null);
  };

  const handleFormSuccess = async (message) => {
    closeForm();
    setNotice(message || "Lưu địa điểm thành công.");
    await loadLocations();
  };

  const handleDelete = async (location) => {
    const id = getLocationId(location);

    if (id == null) {
      setError("Không tìm thấy ID địa điểm.");
      return;
    }

    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa địa điểm "${location.tenViTri}" không?`,
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setNotice("");

    try {
      await locationAPI.remove(id);
      setNotice("Xóa địa điểm thành công.");
      await loadLocations();

      if (page > 1 && pageLocations.length === 1) {
        setPage((current) => current - 1);
      }
    } catch (err) {
      setError(String(getLocationError(err)));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <style>{LOCATION_CSS}</style>

      <main className="lm-page">
        <div className="lm-heading">
          <div>
            <div className="lm-breadcrumb">
              ADMIN <span>/</span> QUẢN LÝ
            </div>
            <h1>Quản lý địa điểm</h1>
            <p>
              Quản lý địa điểm, tỉnh thành và hình ảnh trên hệ thống Airbnb.
            </p>
          </div>

          <button className="lm-btn lm-btn-primary" onClick={openCreate}>
            <i className="fa-solid fa-plus" />
            Thêm địa điểm
          </button>
        </div>

        <div className="lm-stats">
          <article className="lm-stat">
            <div className="lm-stat-icon lm-blue">
              <i className="fa-solid fa-map-location-dot" />
            </div>
            <div>
              <span>Tổng địa điểm</span>
              <strong>{loading ? "—" : locations.length}</strong>
            </div>
          </article>

          <article className="lm-stat">
            <div className="lm-stat-icon lm-green">
              <i className="fa-solid fa-city" />
            </div>
            <div>
              <span>Tỉnh thành</span>
              <strong>{loading ? "—" : provinceCount}</strong>
            </div>
          </article>

          <article className="lm-stat">
            <div className="lm-stat-icon lm-orange">
              <i className="fa-solid fa-earth-asia" />
            </div>
            <div>
              <span>Quốc gia</span>
              <strong>{loading ? "—" : countryCount}</strong>
            </div>
          </article>
        </div>

        <section className="lm-panel">
          <div className="lm-panel-heading">
            <div>
              <h2>Danh sách địa điểm</h2>
              <p>Tìm kiếm, xem chi tiết và cập nhật địa điểm.</p>
            </div>

            <button
              className="lm-btn lm-btn-light"
              onClick={loadLocations}
              disabled={loading}
            >
              <i className={`fa-solid fa-rotate ${loading ? "lm-spin" : ""}`} />
              Làm mới
            </button>
          </div>

          <div className="lm-toolbar">
            <label className="lm-search">
              <i className="fa-solid fa-magnifying-glass" />
              <input
                value={keyword}
                onChange={(event) => {
                  setKeyword(event.target.value);
                  setPage(1);
                }}
                placeholder="Tìm tên địa điểm, tỉnh thành, quốc gia..."
              />
            </label>

            <span className="lm-count">{total} kết quả</span>
          </div>

          {notice && (
            <div className="lm-alert lm-success">
              <i className="fa-solid fa-circle-check" />
              <span>{notice}</span>
              <button onClick={() => setNotice("")}>×</button>
            </div>
          )}

          {error && (
            <div className="lm-alert lm-error">
              <i className="fa-solid fa-circle-exclamation" />
              <span>{error}</span>
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          <div className="lm-table-wrap">
            <table className="lm-table">
              <thead>
                <tr>
                  <th>MÃ</th>
                  <th>ĐỊA ĐIỂM</th>
                  <th>TỈNH THÀNH</th>
                  <th>QUỐC GIA</th>
                  <th className="lm-actions-head">THAO TÁC</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5">
                      <div className="lm-empty">
                        <span className="lm-loader" />
                        Đang tải danh sách địa điểm...
                      </div>
                    </td>
                  </tr>
                ) : pageLocations.length === 0 ? (
                  <tr>
                    <td colSpan="5">
                      <div className="lm-empty">
                        <i className="fa-regular fa-folder-open" />
                        <strong>Không tìm thấy địa điểm</strong>
                        <span>Thử thay đổi từ khóa hoặc làm mới dữ liệu.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pageLocations.map((location, index) => {
                    const id = getLocationId(location);

                    return (
                      <tr key={id ?? index}>
                        <td>
                          <span className="lm-id">#{id ?? "—"}</span>
                        </td>

                        <td>
                          <div className="lm-location">
                            <div className="lm-image">
                              {location.hinhAnh ? (
                                <img
                                  src={location.hinhAnh}
                                  alt={location.tenViTri || "Địa điểm"}
                                />
                              ) : (
                                <i className="fa-solid fa-image" />
                              )}
                            </div>
                            <div>
                              <strong>
                                {location.tenViTri || "Chưa cập nhật"}
                              </strong>
                              <span>
                                {location.tinhThanh || "Chưa có tỉnh thành"}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>{location.tinhThanh || "—"}</td>

                        <td>
                          <span className="lm-country">
                            {location.quocGia || "—"}
                          </span>
                        </td>

                        <td>
                          <div className="lm-actions">
                            <button
                              title="Xem chi tiết"
                              onClick={() => setDetailLocation(location)}
                            >
                              <i className="fa-regular fa-eye" />
                            </button>

                            <button
                              title="Chỉnh sửa"
                              onClick={() => openEdit(location)}
                            >
                              <i className="fa-regular fa-pen-to-square" />
                            </button>

                            <button
                              title="Xóa địa điểm"
                              className="lm-delete"
                              disabled={deletingId === id}
                              onClick={() => handleDelete(location)}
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

          <footer className="lm-pagination">
            <span>
              Hiển thị{" "}
              <strong>
                {rangeStart}–{rangeEnd}
              </strong>{" "}
              trong <strong>{total}</strong> địa điểm
            </span>

            <div className="lm-pagination-controls">
              <button
                disabled={safePage <= 1 || loading}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <i className="fa-solid fa-chevron-left" /> Trước
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1)
                .filter(
                  (number) =>
                    number === 1 ||
                    number === totalPages ||
                    Math.abs(number - safePage) <= 1,
                )
                .map((number, index, pages) => (
                  <span key={number} style={{ display: "contents" }}>
                    {index > 0 && number - pages[index - 1] > 1 && (
                      <span>…</span>
                    )}
                    <button
                      className={number === safePage ? "lm-active" : ""}
                      disabled={loading || number === safePage}
                      onClick={() => setPage(number)}
                    >
                      {number}
                    </button>
                  </span>
                ))}

              <button
                disabled={safePage >= totalPages || loading}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
              >
                Sau <i className="fa-solid fa-chevron-right" />
              </button>
            </div>
          </footer>
        </section>

        {formOpen && (
          <div
            className="lm-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeForm();
            }}
          >
            <div className="lm-modal">
              <div className="lm-modal-head">
                <div>
                  <div className="lm-eyebrow">AIRBNB ADMIN</div>
                  <h2>
                    {formLocation ? "Cập nhật địa điểm" : "Thêm địa điểm mới"}
                  </h2>
                </div>
                <button className="lm-close" onClick={closeForm}>
                  ×
                </button>
              </div>

              <LocationForm
                location={formLocation}
                onSuccess={handleFormSuccess}
                onCancel={closeForm}
              />
            </div>
          </div>
        )}

        {detailLocation && (
          <div
            className="lm-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setDetailLocation(null);
              }
            }}
          >
            <div className="lm-modal">
              <div className="lm-modal-head">
                <div>
                  <div className="lm-eyebrow">AIRBNB ADMIN</div>
                  <h2>Thông tin địa điểm</h2>
                </div>
                <button
                  className="lm-close"
                  onClick={() => setDetailLocation(null)}
                >
                  ×
                </button>
              </div>

              <LocationDetail
                location={detailLocation}
                onClose={() => setDetailLocation(null)}
              />
            </div>
          </div>
        )}
      </main>
    </>
  );
}
