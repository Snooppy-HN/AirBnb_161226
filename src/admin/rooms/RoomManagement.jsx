import { useCallback, useEffect, useMemo, useState } from "react";
import { roomAPI, getRoomList, getRoomError } from "../../api/roomAPI";
import { locationAPI, getLocationList } from "../../api/locationAPI";

const PAGE_SIZE = 8;

const initialForm = {
  tenPhong: "",
  khach: 1,
  phongNgu: 1,
  giuong: 1,
  phongTam: 1,
  moTa: "",
  giaTien: 0,
  mayGiat: false,
  banLa: false,
  tivi: false,
  dieuHoa: false,
  wifi: false,
  bep: false,
  doXe: false,
  hoBoi: false,
  banUi: false,
  maViTri: "",
  hinhAnh: "",
};

const ROOM_CSS = `
.rm-page{padding:30px 32px 42px;background:#f7f8fa;min-height:100%;color:#292f39}
.rm-page *{box-sizing:border-box}
.rm-heading{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:24px}
.rm-breadcrumb{font-size:10px;font-weight:800;letter-spacing:1px;color:#9aa1ac;margin-bottom:9px}
.rm-breadcrumb span{color:#ff385c;padding:0 7px}
.rm-heading h1{font-size:25px;margin:0 0 7px;font-weight:750}
.rm-heading p{font-size:12px;color:#9299a3;margin:0}
.rm-btn{border:0;border-radius:8px;padding:10px 14px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px}
.rm-btn:disabled{opacity:.55;cursor:not-allowed}
.rm-primary{background:#ff385c;color:#fff}
.rm-primary:hover{background:#e92f51}
.rm-light{background:#fff;color:#59616e;border:1px solid #e9ebef}
.rm-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:20px}
.rm-stat{background:#fff;border:1px solid #edf0f3;border-radius:12px;padding:16px;display:flex;align-items:center;gap:12px;box-shadow:0 2px 8px #1d29390a}
.rm-stat-icon{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;font-size:16px;flex-shrink:0}
.rm-blue{background:#edf4ff;color:#4385e8}.rm-green{background:#eaf8f1;color:#31a875}.rm-orange{background:#fff5e9;color:#e69a36}.rm-purple{background:#f3edff;color:#8c63d5}
.rm-stat span{display:block;font-size:10px;color:#9299a3;margin-bottom:5px}
.rm-stat strong{font-size:21px;font-weight:750}
.rm-panel{background:#fff;border:1px solid #edf0f3;border-radius:13px;box-shadow:0 2px 10px #1d29390a;overflow:hidden}
.rm-panel-head{padding:19px 21px 15px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.rm-panel-head h2{font-size:15px;margin:0 0 5px;font-weight:750}
.rm-panel-head p{font-size:11px;color:#9299a3;margin:0}
.rm-toolbar{padding:0 21px 16px;display:flex;align-items:center;gap:10px}
.rm-search{height:40px;border:1px solid #e8eaf0;border-radius:9px;display:flex;align-items:center;gap:10px;padding:0 12px;max-width:450px;width:100%;color:#9ba1ab}
.rm-search input{border:0;outline:0;min-width:0;flex:1;font:inherit;font-size:12px;background:transparent}
.rm-filter{height:40px;border:1px solid #e8eaf0;border-radius:9px;padding:0 11px;background:#fff;color:#59616e;font-size:11px;outline:0}
.rm-alert{margin:0 21px 14px;padding:11px 13px;border-radius:8px;font-size:12px;display:flex;align-items:center;gap:9px}
.rm-error{background:#fff0f0;color:#d64242;border:1px solid #ffdddd}
.rm-success{background:#effaf4;color:#218653;border:1px solid #d7f1e2}
.rm-alert button{margin-left:auto;border:0;background:transparent;color:inherit;font-size:18px;cursor:pointer}
.rm-table-wrap{width:100%;overflow-x:auto}
.rm-table{width:100%;min-width:1000px;border-collapse:collapse}
.rm-table th{background:#fafbfc;color:#9298a3;font-size:9px;font-weight:800;letter-spacing:.65px;text-align:left;padding:13px 15px;border-top:1px solid #f0f1f4;border-bottom:1px solid #f0f1f4;white-space:nowrap}
.rm-table td{padding:13px 15px;border-bottom:1px solid #f0f1f4;font-size:11px;color:#59616d;vertical-align:middle}
.rm-table tbody tr:hover{background:#fcfcfd}
.rm-room-cell{display:flex;align-items:center;gap:10px;min-width:190px}
.rm-room-img{width:54px;height:43px;border-radius:7px;object-fit:cover;background:#f0f1f3;flex-shrink:0}
.rm-room-cell strong{display:block;font-size:11px;color:#3d444e;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rm-room-cell small{display:block;font-size:10px;color:#9299a3;margin-top:4px}
.rm-price{font-weight:750;color:#333b47;white-space:nowrap}
.rm-chip{display:inline-flex;padding:5px 8px;border-radius:7px;background:#edf4ff;color:#4385e8;font-size:10px;font-weight:700}
.rm-actions{display:flex;align-items:center;gap:6px}
.rm-icon-btn{width:30px;height:30px;border:1px solid #eceef2;border-radius:8px;background:#fff;color:#7d8591;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:11px}
.rm-icon-btn.view:hover{color:#3786d9;background:#f2f8ff}
.rm-icon-btn.edit:hover{color:#dc982c;background:#fffaf1}
.rm-icon-btn.delete:hover{color:#e24d58;background:#fff5f6}
.rm-empty{min-height:170px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;color:#9ba1aa;font-size:12px}
.rm-empty i{font-size:25px;color:#c5cad2}
.rm-empty strong{font-size:12px;color:#656d79}
.rm-pagination{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px;border-top:1px solid #f0f1f4}
.rm-pagination-info{font-size:10px;color:#9298a3}
.rm-pages{display:flex;align-items:center;gap:6px}
.rm-pages button{height:30px;min-width:30px;padding:0 9px;border:1px solid #e9ebef;border-radius:7px;background:#fff;color:#69717d;font-size:11px;cursor:pointer}
.rm-pages button:disabled{opacity:.4;cursor:not-allowed}
.rm-pages button.current{background:#ff385c;border-color:#ff385c;color:#fff}
.rm-overlay{position:fixed;inset:0;z-index:1200;background:#18202b80;display:flex;align-items:center;justify-content:center;padding:18px;backdrop-filter:blur(3px)}
.rm-modal{width:720px;max-width:100%;max-height:92vh;overflow-y:auto;background:#fff;border-radius:15px;padding:23px;box-shadow:0 20px 60px #0002}
.rm-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:19px}
.rm-modal-head h2{font-size:17px;margin:0 0 5px}
.rm-modal-head p{font-size:11px;color:#969ca6;margin:0}
.rm-close{width:30px;height:30px;border:0;border-radius:8px;background:#f3f4f6;color:#777f8b;cursor:pointer}
.rm-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}
.rm-field{display:flex;flex-direction:column;gap:6px}
.rm-field.full{grid-column:1/-1}
.rm-field label{font-size:10px;font-weight:700;color:#626a76}
.rm-field input,.rm-field textarea,.rm-field select{width:100%;border:1px solid #e5e8ed;border-radius:8px;padding:10px 11px;font:inherit;font-size:12px;color:#353c47;outline:0;background:#fff}
.rm-field textarea{min-height:75px;resize:vertical}
.rm-field input:focus,.rm-field textarea:focus,.rm-field select:focus{border-color:#ff9bad;box-shadow:0 0 0 3px #ff385c10}
.rm-features{grid-column:1/-1;border-top:1px solid #eff0f3;padding-top:13px}
.rm-features-title{font-size:11px;font-weight:750;margin-bottom:12px}
.rm-feature-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:11px}
.rm-feature{display:flex;align-items:center;gap:8px;font-size:11px;color:#59616d}
.rm-feature input{accent-color:#ff385c;width:15px;height:15px}
.rm-preview{width:100%;height:150px;object-fit:cover;border-radius:9px;background:#f3f4f6;margin-top:8px}
.rm-modal-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:19px}
.rm-detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 18px;border-top:1px solid #eff0f3}
.rm-detail-item{padding:12px 0;border-bottom:1px solid #eff0f3}
.rm-detail-item small{display:block;font-size:9px;color:#999faa;margin-bottom:5px}
.rm-detail-item strong{font-size:12px;color:#414853}
.rm-detail-image{width:100%;height:210px;object-fit:cover;border-radius:10px;margin-bottom:15px;background:#f2f3f5}
.rm-feature-list{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}
.rm-feature-tag{font-size:10px;padding:6px 9px;border-radius:20px;background:#edf8f1;color:#27865a}
.rm-loader{width:19px;height:19px;border:2px solid #eceef2;border-top-color:#ff385c;border-radius:50%;animation:rm-spin .7s linear infinite}
@keyframes rm-spin{to{transform:rotate(360deg)}}
@media(max-width:950px){.rm-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:700px){.rm-page{padding:20px 12px 28px}.rm-heading{align-items:flex-start;flex-direction:column}.rm-heading h1{font-size:22px}.rm-heading>.rm-btn{width:100%}.rm-panel-head{padding:16px 13px}.rm-toolbar{padding:0 13px 13px;align-items:stretch;flex-direction:column}.rm-search{max-width:none}.rm-filter{width:100%}.rm-alert{margin-left:13px;margin-right:13px}.rm-pagination{padding:12px 13px;align-items:flex-start;flex-direction:column}.rm-modal{padding:17px}}
@media(max-width:430px){.rm-stats{grid-template-columns:1fr}.rm-form-grid,.rm-detail-grid{grid-template-columns:1fr}.rm-field.full,.rm-features{grid-column:auto}.rm-feature-grid{grid-template-columns:1fr 1fr}}
`;

const getRoomId = (room) => room?.id ?? room?.maPhong;

const formatPrice = (value) =>
  Number(value || 0).toLocaleString("vi-VN") + " đ";

const getResponseContent = (response) =>
  response?.data?.content ?? response?.data;

const getCreatedId = (response) => {
  const content = getResponseContent(response);
  return (
    content?.id ??
    content?.maPhong ??
    content?.data?.id ??
    content?.data?.maPhong ??
    response?.data?.id ??
    null
  );
};

const features = [
  ["mayGiat", "Máy giặt"],
  ["banLa", "Bàn là"],
  ["tivi", "Tivi"],
  ["dieuHoa", "Điều hòa"],
  ["wifi", "Wi-Fi"],
  ["bep", "Bếp"],
  ["doXe", "Đỗ xe"],
  ["hoBoi", "Hồ bơi"],
  ["banUi", "Bàn ủi"],
];

export default function RoomManagement() {
  const [rooms, setRooms] = useState([]);
  const [locations, setLocations] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [detailRoom, setDetailRoom] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const loadRooms = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await roomAPI.getAll();
      setRooms(getRoomList(response));
    } catch (err) {
      setRooms([]);
      setError(String(getRoomError(err)));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadLocations = useCallback(async () => {
    try {
      const response = await locationAPI.getAll();
      setLocations(getLocationList(response));
    } catch {
      setLocations([]);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([loadRooms(), loadLocations()]);
    };

    fetchData();
  }, [loadRooms, loadLocations]);

  useEffect(() => {
    if (!imageFile) return;

    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const filteredRooms = useMemo(() => {
    const search = keyword.trim().toLocaleLowerCase("vi");

    return rooms.filter((room) => {
      const matchesSearch =
        !search ||
        [getRoomId(room), room.tenPhong, room.maViTri, room.moTa]
          .filter((value) => value !== null && value !== undefined)
          .join(" ")
          .toLocaleLowerCase("vi")
          .includes(search);

      const matchesFilter =
        filter === "all" ||
        (filter === "wifi" && room.wifi) ||
        (filter === "pool" && room.hoBoi) ||
        (filter === "parking" && room.doXe);

      return matchesSearch && matchesFilter;
    });
  }, [rooms, keyword, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredRooms.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRooms = filteredRooms.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const wifiCount = rooms.filter((room) => room.wifi).length;
  const poolCount = rooms.filter((room) => room.hoBoi).length;

  const getLocationName = (id) => {
    const location = locations.find((item) => Number(item.id) === Number(id));
    return location
      ? `${location.tenViTri} - ${location.tinhThanh}`
      : `Vị trí #${id ?? "—"}`;
  };

  const resetForm = () => {
    setForm(initialForm);
    setImageFile(null);
    setImagePreview("");
    setEditingRoom(null);
  };

  const openCreate = () => {
    resetForm();
    setFormOpen(true);
    setError("");
  };

  const openEdit = (room) => {
    setEditingRoom(room);
    setForm({
      tenPhong: room.tenPhong ?? "",
      khach: room.khach ?? 1,
      phongNgu: room.phongNgu ?? 1,
      giuong: room.giuong ?? 1,
      phongTam: room.phongTam ?? 1,
      moTa: room.moTa ?? "",
      giaTien: room.giaTien ?? 0,
      mayGiat: Boolean(room.mayGiat),
      banLa: Boolean(room.banLa),
      tivi: Boolean(room.tivi),
      dieuHoa: Boolean(room.dieuHoa),
      wifi: Boolean(room.wifi),
      bep: Boolean(room.bep),
      doXe: Boolean(room.doXe),
      hoBoi: Boolean(room.hoBoi),
      banUi: Boolean(room.banUi),
      maViTri: room.maViTri ?? "",
      hinhAnh: room.hinhAnh ?? "",
    });
    setImageFile(null);
    setImagePreview(room.hinhAnh ?? "");
    setError("");
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    resetForm();
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn tệp hình ảnh.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ảnh không được vượt quá 5MB.");
      return;
    }

    setError("");
    setImageFile(file);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!form.tenPhong.trim()) {
      setError("Vui lòng nhập tên phòng.");
      return;
    }

    if (!form.maViTri) {
      setError("Vui lòng chọn vị trí cho phòng.");
      return;
    }

    const numberFields = ["khach", "phongNgu", "giuong", "phongTam", "giaTien"];

    for (const field of numberFields) {
      const value = Number(form[field]);

      if (!Number.isFinite(value) || value < 0) {
        setError("Các thông tin số lượng và giá tiền phải hợp lệ.");
        return;
      }
    }

    setSaving(true);

    const payload = {
      id: editingRoom ? Number(getRoomId(editingRoom)) : 0,
      tenPhong: form.tenPhong.trim(),
      khach: Number(form.khach),
      phongNgu: Number(form.phongNgu),
      giuong: Number(form.giuong),
      phongTam: Number(form.phongTam),
      moTa: form.moTa.trim(),
      giaTien: Number(form.giaTien),
      mayGiat: Boolean(form.mayGiat),
      banLa: Boolean(form.banLa),
      tivi: Boolean(form.tivi),
      dieuHoa: Boolean(form.dieuHoa),
      wifi: Boolean(form.wifi),
      bep: Boolean(form.bep),
      doXe: Boolean(form.doXe),
      hoBoi: Boolean(form.hoBoi),
      banUi: Boolean(form.banUi),
      maViTri: Number(form.maViTri),
      hinhAnh: form.hinhAnh || "",
    };

    let savedId = editingRoom ? getRoomId(editingRoom) : null;
    let roomSaved = false;

    try {
      let response;

      if (editingRoom) {
        response = await roomAPI.update(savedId, payload);
        roomSaved = true;
      } else {
        response = await roomAPI.create(payload);
        savedId = getCreatedId(response);
        roomSaved = true;
      }

      if (imageFile) {
        if (!savedId) {
          throw new Error(
            "Phòng đã được lưu nhưng không lấy được mã phòng để tải ảnh. Hãy mở sửa phòng và tải ảnh lại.",
          );
        }

        await roomAPI.uploadImage(savedId, imageFile);
      }

      setNotice(
        editingRoom ? "Cập nhật phòng thành công." : "Thêm phòng thành công.",
      );

      setFormOpen(false);
      resetForm();
      await loadRooms();
    } catch (err) {
      if (roomSaved && imageFile) {
        setError(
          `Thông tin phòng đã được lưu, nhưng tải ảnh thất bại: ${getRoomError(err)}`,
        );
        setFormOpen(false);
        resetForm();
        await loadRooms();
      } else {
        setError(String(getRoomError(err)));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (room) => {
    const id = getRoomId(room);

    if (id == null) {
      setError("Không tìm thấy mã phòng.");
      return;
    }

    if (!window.confirm(`Bạn có chắc muốn xóa phòng "${room.tenPhong}"?`)) {
      return;
    }

    setError("");
    setNotice("");

    try {
      await roomAPI.remove(id);
      setNotice("Xóa phòng thành công.");
      await loadRooms();

      if (page > 1 && pageRooms.length === 1) {
        setPage((current) => current - 1);
      }
    } catch (err) {
      setError(String(getRoomError(err)));
    }
  };

  const rangeStart =
    filteredRooms.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredRooms.length);

  return (
    <>
      <style>{ROOM_CSS}</style>

      <main className="rm-page">
        <div className="rm-heading">
          <div>
            <div className="rm-breadcrumb">
              ADMIN <span>/</span> QUẢN LÝ
            </div>
            <h1>Quản lý phòng cho thuê</h1>
            <p>Quản lý thông tin phòng, giá thuê, tiện nghi và hình ảnh.</p>
          </div>

          <button className="rm-btn rm-primary" onClick={openCreate}>
            <i className="fa-solid fa-plus" />
            Thêm phòng mới
          </button>
        </div>

        <div className="rm-stats">
          <article className="rm-stat">
            <div className="rm-stat-icon rm-blue">
              <i className="fa-solid fa-house" />
            </div>
            <div>
              <span>Tổng số phòng</span>
              <strong>{loading ? "—" : rooms.length}</strong>
            </div>
          </article>

          <article className="rm-stat">
            <div className="rm-stat-icon rm-green">
              <i className="fa-solid fa-wifi" />
            </div>
            <div>
              <span>Phòng có Wi-Fi</span>
              <strong>{loading ? "—" : wifiCount}</strong>
            </div>
          </article>

          <article className="rm-stat">
            <div className="rm-stat-icon rm-orange">
              <i className="fa-solid fa-water-ladder" />
            </div>
            <div>
              <span>Phòng có hồ bơi</span>
              <strong>{loading ? "—" : poolCount}</strong>
            </div>
          </article>

          <article className="rm-stat">
            <div className="rm-stat-icon rm-purple">
              <i className="fa-solid fa-filter" />
            </div>
            <div>
              <span>Kết quả tìm kiếm</span>
              <strong>{loading ? "—" : filteredRooms.length}</strong>
            </div>
          </article>
        </div>

        <section className="rm-panel">
          <div className="rm-panel-head">
            <div>
              <h2>Danh sách phòng cho thuê</h2>
              <p>Dữ liệu phòng được tải trực tiếp từ hệ thống.</p>
            </div>

            <button
              className="rm-btn rm-light"
              onClick={() => {
                loadRooms();
                loadLocations();
              }}
              disabled={loading}
            >
              <i className="fa-solid fa-rotate" />
              Làm mới
            </button>
          </div>

          <div className="rm-toolbar">
            <label className="rm-search">
              <i className="fa-solid fa-magnifying-glass" />
              <input
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPage(1);
                }}
                placeholder="Tìm tên phòng, mã phòng, mã vị trí..."
              />
            </label>

            <select
              className="rm-filter"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">Tất cả tiện nghi</option>
              <option value="wifi">Có Wi-Fi</option>
              <option value="pool">Có hồ bơi</option>
              <option value="parking">Có chỗ đỗ xe</option>
            </select>
          </div>

          {notice && (
            <div className="rm-alert rm-success">
              <i className="fa-solid fa-circle-check" />
              <span>{notice}</span>
              <button onClick={() => setNotice("")}>×</button>
            </div>
          )}

          {error && (
            <div className="rm-alert rm-error">
              <i className="fa-solid fa-circle-exclamation" />
              <span>{error}</span>
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          <div className="rm-table-wrap">
            <table className="rm-table">
              <thead>
                <tr>
                  <th>PHÒNG CHO THUÊ</th>
                  <th>MÃ VỊ TRÍ</th>
                  <th>SỨC CHỨA</th>
                  <th>PHÒNG NGỦ</th>
                  <th>GIƯỜNG</th>
                  <th>PHÒNG TẮM</th>
                  <th>GIÁ / ĐÊM</th>
                  <th>THAO TÁC</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8">
                      <div className="rm-empty">
                        <span className="rm-loader" />
                        Đang tải danh sách phòng...
                      </div>
                    </td>
                  </tr>
                ) : pageRooms.length === 0 ? (
                  <tr>
                    <td colSpan="8">
                      <div className="rm-empty">
                        <i className="fa-regular fa-folder-open" />
                        <strong>Không tìm thấy phòng</strong>
                        <span>Thử thay đổi từ khóa hoặc bộ lọc.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pageRooms.map((room, index) => (
                    <tr key={getRoomId(room) ?? index}>
                      <td>
                        <div className="rm-room-cell">
                          {room.hinhAnh ? (
                            <img
                              className="rm-room-img"
                              src={room.hinhAnh}
                              alt={room.tenPhong}
                            />
                          ) : (
                            <div className="rm-room-img" />
                          )}
                          <div>
                            <strong>{room.tenPhong || "Chưa có tên"}</strong>
                            <small>Mã phòng: #{getRoomId(room)}</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="rm-chip">#{room.maViTri ?? "—"}</span>
                      </td>
                      <td>{room.khach ?? 0} khách</td>
                      <td>{room.phongNgu ?? 0}</td>
                      <td>{room.giuong ?? 0}</td>
                      <td>{room.phongTam ?? 0}</td>
                      <td className="rm-price">{formatPrice(room.giaTien)}</td>

                      <td>
                        <div className="rm-actions">
                          <button
                            className="rm-icon-btn view"
                            title="Xem chi tiết"
                            onClick={() => setDetailRoom(room)}
                          >
                            <i className="fa-regular fa-eye" />
                          </button>
                          <button
                            className="rm-icon-btn edit"
                            title="Chỉnh sửa"
                            onClick={() => openEdit(room)}
                          >
                            <i className="fa-regular fa-pen-to-square" />
                          </button>
                          <button
                            className="rm-icon-btn delete"
                            title="Xóa phòng"
                            onClick={() => handleDelete(room)}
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
          </div>

          {!loading && filteredRooms.length > 0 && (
            <div className="rm-pagination">
              <span className="rm-pagination-info">
                Hiển thị {rangeStart}–{rangeEnd} trong {filteredRooms.length}{" "}
                phòng
              </span>

              <div className="rm-pages">
                <button disabled={safePage <= 1} onClick={() => setPage(1)}>
                  <i className="fa-solid fa-angles-left" />
                </button>
                <button
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <i className="fa-solid fa-angle-left" />
                </button>
                <button className="current">{safePage}</button>
                <button
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <i className="fa-solid fa-angle-right" />
                </button>
                <button
                  disabled={safePage >= totalPages}
                  onClick={() => setPage(totalPages)}
                >
                  <i className="fa-solid fa-angles-right" />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {formOpen && (
        <div className="rm-overlay">
          <form className="rm-modal" onSubmit={handleSave}>
            <div className="rm-modal-head">
              <div>
                <h2>{editingRoom ? "Cập nhật phòng" : "Thêm phòng mới"}</h2>
                <p>Nhập thông tin phòng và các tiện nghi đi kèm.</p>
              </div>
              <button type="button" className="rm-close" onClick={closeForm}>
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            <div className="rm-form-grid">
              <div className="rm-field full">
                <label>Tên phòng</label>
                <input
                  value={form.tenPhong}
                  onChange={(e) =>
                    setForm({ ...form, tenPhong: e.target.value })
                  }
                  placeholder="Ví dụ: Căn hộ view biển Đà Nẵng"
                  required
                />
              </div>

              <div className="rm-field full">
                <label>Vị trí</label>
                <select
                  value={form.maViTri}
                  onChange={(e) =>
                    setForm({ ...form, maViTri: e.target.value })
                  }
                  required
                >
                  <option value="">-- Chọn vị trí --</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.tenViTri} - {location.tinhThanh}
                    </option>
                  ))}
                </select>
                {locations.length === 0 && (
                  <small>
                    Chưa tải được danh sách vị trí. Hãy kiểm tra API vị trí.
                  </small>
                )}
              </div>

              <div className="rm-field">
                <label>Số lượng khách</label>
                <input
                  type="number"
                  min="1"
                  value={form.khach}
                  onChange={(e) => setForm({ ...form, khach: e.target.value })}
                  required
                />
              </div>

              <div className="rm-field">
                <label>Giá tiền / đêm (VNĐ)</label>
                <input
                  type="number"
                  min="0"
                  value={form.giaTien}
                  onChange={(e) =>
                    setForm({ ...form, giaTien: e.target.value })
                  }
                  required
                />
              </div>

              <div className="rm-field">
                <label>Số phòng ngủ</label>
                <input
                  type="number"
                  min="0"
                  value={form.phongNgu}
                  onChange={(e) =>
                    setForm({ ...form, phongNgu: e.target.value })
                  }
                />
              </div>

              <div className="rm-field">
                <label>Số giường</label>
                <input
                  type="number"
                  min="0"
                  value={form.giuong}
                  onChange={(e) => setForm({ ...form, giuong: e.target.value })}
                />
              </div>

              <div className="rm-field">
                <label>Số phòng tắm</label>
                <input
                  type="number"
                  min="0"
                  value={form.phongTam}
                  onChange={(e) =>
                    setForm({ ...form, phongTam: e.target.value })
                  }
                />
              </div>

              <div className="rm-field full">
                <label>Mô tả phòng</label>
                <textarea
                  value={form.moTa}
                  onChange={(e) => setForm({ ...form, moTa: e.target.value })}
                  placeholder="Mô tả chi tiết về phòng..."
                />
              </div>

              <div className="rm-features">
                <div className="rm-features-title">Tiện nghi phòng</div>
                <div className="rm-feature-grid">
                  {features.map(([key, label]) => (
                    <label className="rm-feature" key={key}>
                      <input
                        type="checkbox"
                        checked={Boolean(form[key])}
                        onChange={(e) =>
                          setForm({ ...form, [key]: e.target.checked })
                        }
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="rm-field full">
                <label>Ảnh phòng</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />

                {imagePreview && (
                  <img
                    className="rm-preview"
                    src={imagePreview}
                    alt="Ảnh xem trước"
                  />
                )}

                <small>
                  Chọn ảnh tối đa 5MB. Ảnh sẽ được tải lên sau khi lưu thông tin
                  phòng.
                </small>
              </div>
            </div>

            <div className="rm-modal-actions">
              <button
                type="button"
                className="rm-btn rm-light"
                onClick={closeForm}
                disabled={saving}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rm-btn rm-primary"
                disabled={saving}
              >
                {saving ? "Đang lưu..." : "Lưu phòng"}
              </button>
            </div>
          </form>
        </div>
      )}

      {detailRoom && (
        <div className="rm-overlay" onClick={() => setDetailRoom(null)}>
          <section className="rm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="rm-modal-head">
              <div>
                <h2>Chi tiết phòng #{getRoomId(detailRoom)}</h2>
                <p>Thông tin phòng cho thuê trên hệ thống.</p>
              </div>
              <button className="rm-close" onClick={() => setDetailRoom(null)}>
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            {detailRoom.hinhAnh && (
              <img
                className="rm-detail-image"
                src={detailRoom.hinhAnh}
                alt={detailRoom.tenPhong}
              />
            )}

            <h3>{detailRoom.tenPhong}</h3>
            <div className="rm-detail-grid">
              <div className="rm-detail-item">
                <small>MÃ PHÒNG</small>
                <strong>#{getRoomId(detailRoom)}</strong>
              </div>
              <div className="rm-detail-item">
                <small>VỊ TRÍ</small>
                <strong>{getLocationName(detailRoom.maViTri)}</strong>
              </div>
              <div className="rm-detail-item">
                <small>GIÁ / ĐÊM</small>
                <strong>{formatPrice(detailRoom.giaTien)}</strong>
              </div>
              <div className="rm-detail-item">
                <small>SỨC CHỨA</small>
                <strong>{detailRoom.khach ?? 0} khách</strong>
              </div>
              <div className="rm-detail-item">
                <small>PHÒNG NGỦ</small>
                <strong>{detailRoom.phongNgu ?? 0}</strong>
              </div>
              <div className="rm-detail-item">
                <small>GIƯỜNG</small>
                <strong>{detailRoom.giuong ?? 0}</strong>
              </div>
              <div className="rm-detail-item">
                <small>PHÒNG TẮM</small>
                <strong>{detailRoom.phongTam ?? 0}</strong>
              </div>
            </div>

            <div className="rm-detail-item">
              <small>MÔ TẢ</small>
              <strong>{detailRoom.moTa || "Chưa có mô tả."}</strong>
            </div>

            <div className="rm-feature-list">
              {features
                .filter(([key]) => detailRoom[key])
                .map(([, label]) => (
                  <span className="rm-feature-tag" key={label}>
                    <i className="fa-solid fa-check" /> {label}
                  </span>
                ))}
            </div>

            <div className="rm-modal-actions">
              <button
                className="rm-btn rm-primary"
                onClick={() => setDetailRoom(null)}
              >
                Đóng
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
