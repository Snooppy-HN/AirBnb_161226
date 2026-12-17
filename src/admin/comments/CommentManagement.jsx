import { useCallback, useEffect, useMemo, useState } from "react";
import {
  commentAPI,
  getCommentList,
  getCommentError,
} from "../../api/commentAPI";

const PAGE_SIZE = 8;

const COMMENT_PAGE_CSS = `
.cm-page{padding:28px 30px 40px;background:#f7f8fa;min-height:100%;color:#252a34;font-family:inherit}
.cm-heading{display:flex;justify-content:space-between;align-items:center;gap:18px;margin-bottom:24px}
.cm-breadcrumb{font-size:10px;font-weight:800;letter-spacing:1.1px;color:#a0a5af;margin-bottom:8px}
.cm-breadcrumb span{padding:0 7px;color:#ff385c}
.cm-heading h1{font-size:25px;font-weight:750;margin:0 0 7px;color:#242832}
.cm-heading p{font-size:13px;color:#9298a3;margin:0}
.cm-btn{border:0;border-radius:9px;padding:10px 15px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;transition:.2s}
.cm-btn:disabled{opacity:.55;cursor:not-allowed}
.cm-btn-primary{background:#ff385c;color:#fff;box-shadow:0 4px 10px #ff385c26}
.cm-btn-primary:hover{background:#e92e50;transform:translateY(-1px)}
.cm-btn-light{background:#fff;color:#535b68;border:1px solid #e9ebef}
.cm-btn-light:hover{background:#f8f9fb}
.cm-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-bottom:22px}
.cm-stat{background:#fff;border:1px solid #eef0f3;border-radius:13px;padding:17px 19px;display:flex;align-items:center;gap:14px;box-shadow:0 3px 12px #1c24300a}
.cm-stat-icon{width:43px;height:43px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:17px}
.cm-icon-blue{background:#edf4ff;color:#4385e8}.cm-icon-orange{background:#fff5e9;color:#e69a36}.cm-icon-green{background:#eaf8f1;color:#31a875}
.cm-stat span{display:block;font-size:11px;color:#9298a3;margin-bottom:5px}
.cm-stat strong{font-size:22px;font-weight:750;color:#282e39}
.cm-panel{background:#fff;border:1px solid #eef0f3;border-radius:14px;box-shadow:0 3px 14px #1c24300a;overflow:hidden}
.cm-panel-head{padding:19px 21px 15px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.cm-panel-head h2{font-size:15px;margin:0 0 5px;font-weight:750;color:#303641}
.cm-panel-head p{font-size:11px;color:#9aa0aa;margin:0}
.cm-toolbar{padding:0 21px 17px;display:flex;align-items:center;justify-content:space-between;gap:14px}
.cm-search{height:40px;border:1px solid #e8eaf0;border-radius:9px;display:flex;align-items:center;gap:10px;padding:0 12px;max-width:490px;width:100%;color:#9ba1ab}
.cm-search:focus-within{border-color:#ff9bad;box-shadow:0 0 0 3px #ff385c10}
.cm-search input{border:0;outline:0;min-width:0;flex:1;font:inherit;font-size:12px;color:#333;background:transparent}
.cm-search input::placeholder{color:#a5aab3}
.cm-count{font-size:11px;color:#9298a3;white-space:nowrap}
.cm-alert{margin:0 21px 14px;padding:11px 13px;border-radius:8px;font-size:12px;display:flex;align-items:center;gap:9px}
.cm-alert-error{background:#fff0f0;color:#d64242;border:1px solid #ffdddd}
.cm-alert-success{background:#effaf4;color:#218653;border:1px solid #d7f1e2}
.cm-alert button{margin-left:auto;border:0;background:transparent;color:inherit;font-size:18px;cursor:pointer}
.cm-table-wrap{width:100%;overflow-x:auto}
.cm-table{width:100%;min-width:900px;border-collapse:collapse}
.cm-table th{background:#fafbfc;color:#9298a3;font-size:9px;font-weight:800;letter-spacing:.65px;text-align:left;padding:13px 15px;border-top:1px solid #f0f1f4;border-bottom:1px solid #f0f1f4;white-space:nowrap}
.cm-table td{padding:14px 15px;border-bottom:1px solid #f0f1f4;font-size:11px;color:#59616d;vertical-align:middle}
.cm-table tbody tr:hover{background:#fcfcfd}
.cm-id{font-weight:750;color:#59616d}
.cm-room{display:inline-flex;align-items:center;padding:5px 9px;border-radius:7px;background:#f1f5ff;color:#4776c5;font-weight:700;font-size:10px}
.cm-user{display:flex;align-items:center;gap:9px;min-width:130px}
.cm-avatar{width:31px;height:31px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#fff0f3;color:#e94b69;font-weight:800;font-size:11px;flex-shrink:0}
.cm-user strong{display:block;color:#414853;font-size:11px}
.cm-user span{display:block;color:#a0a5ae;font-size:9px;margin-top:3px}
.cm-date{white-space:nowrap}
.cm-rating{display:inline-flex;align-items:center;gap:4px;color:#d99a24;font-weight:750;white-space:nowrap}
.cm-content{max-width:230px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#69717d}
.cm-actions{display:flex;align-items:center;gap:6px}
.cm-icon-btn{width:30px;height:30px;border:1px solid #eceef2;border-radius:8px;background:#fff;color:#7d8591;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:11px}
.cm-icon-btn:hover{background:#f7f8fa;color:#343b46}
.cm-icon-btn.cm-view:hover{color:#3786d9;border-color:#cfe4fb;background:#f2f8ff}
.cm-icon-btn.cm-edit:hover{color:#dc982c;border-color:#f6dfb9;background:#fffaf1}
.cm-icon-btn.cm-delete:hover{color:#e24d58;border-color:#f5cbd0;background:#fff5f6}
.cm-empty{min-height:180px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;color:#9ba1aa;font-size:12px}
.cm-empty i{font-size:25px;color:#c5cad2}
.cm-empty strong{font-size:12px;color:#656d79}
.cm-pagination{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px;border-top:1px solid #f0f1f4}
.cm-pagination-info{font-size:10px;color:#9298a3}
.cm-page-buttons{display:flex;align-items:center;gap:6px}
.cm-page-buttons button{height:30px;min-width:30px;padding:0 9px;border:1px solid #e9ebef;border-radius:7px;background:#fff;color:#69717d;font-size:11px;cursor:pointer}
.cm-page-buttons button:disabled{opacity:.4;cursor:not-allowed}
.cm-page-buttons button.cm-current{background:#ff385c;border-color:#ff385c;color:#fff}
.cm-overlay{position:fixed;inset:0;z-index:1200;background:#18202b80;display:flex;align-items:center;justify-content:center;padding:18px;backdrop-filter:blur(3px)}
.cm-modal{width:520px;max-width:100%;max-height:90vh;overflow-y:auto;background:#fff;border-radius:15px;padding:23px;box-shadow:0 20px 60px #0002}
.cm-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:19px}
.cm-modal-head h2{font-size:17px;margin:0 0 5px;color:#292f39}
.cm-modal-head p{font-size:11px;color:#969ca6;margin:0}
.cm-close{width:30px;height:30px;border:0;border-radius:8px;background:#f3f4f6;color:#777f8b;cursor:pointer}
.cm-detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 18px;border-top:1px solid #eff0f3}
.cm-detail-item{padding:12px 0;border-bottom:1px solid #eff0f3}
.cm-detail-item small{display:block;font-size:9px;color:#999faa;margin-bottom:5px}
.cm-detail-item strong{font-size:12px;color:#414853}
.cm-detail-content{margin-top:15px}
.cm-detail-content small{display:block;font-size:10px;color:#999faa;margin-bottom:8px}
.cm-detail-content div{background:#f7f8fa;border:1px solid #eef0f3;border-radius:9px;padding:13px;font-size:12px;line-height:1.7;color:#4e5662;white-space:pre-wrap;overflow-wrap:anywhere}
.cm-form{display:grid;grid-template-columns:1fr 1fr;gap:13px}
.cm-field{display:flex;flex-direction:column;gap:6px}
.cm-field-full{grid-column:1/-1}
.cm-field label{font-size:10px;font-weight:700;color:#626a76}
.cm-field input,.cm-field select,.cm-field textarea{width:100%;box-sizing:border-box;border:1px solid #e5e8ed;border-radius:8px;padding:10px 11px;font:inherit;font-size:12px;color:#353c47;outline:0;background:#fff}
.cm-field input:focus,.cm-field select:focus,.cm-field textarea:focus{border-color:#ff9bad;box-shadow:0 0 0 3px #ff385c10}
.cm-field textarea{resize:vertical;min-height:100px;line-height:1.6}
.cm-modal-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:19px}
.cm-spin{animation:cm-rotate .8s linear infinite}
@keyframes cm-rotate{to{transform:rotate(360deg)}}
.cm-loader{width:20px;height:20px;border:2px solid #eceef2;border-top-color:#ff385c;border-radius:50%;animation:cm-rotate .7s linear infinite}
@media(max-width:850px){.cm-page{padding:23px 18px 32px}.cm-stats{gap:10px}.cm-stat{padding:14px}}
@media(max-width:620px){.cm-page{padding:19px 12px 27px}.cm-heading{align-items:flex-start;flex-direction:column}.cm-heading h1{font-size:22px}.cm-heading>.cm-btn{width:100%}.cm-stats{grid-template-columns:1fr}.cm-panel-head{padding:16px 13px;align-items:flex-start}.cm-toolbar{padding:0 13px 13px;align-items:stretch;flex-direction:column}.cm-search{max-width:none;box-sizing:border-box}.cm-count{align-self:flex-end}.cm-alert{margin-left:13px;margin-right:13px}.cm-pagination{padding:12px 13px;align-items:flex-start;flex-direction:column}.cm-modal{padding:17px}.cm-form,.cm-detail-grid{grid-template-columns:1fr}.cm-field-full{grid-column:auto}}
`;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("vi-VN");
};

const getCommentId = (comment) => comment?.id ?? comment?.maBinhLuan;

export default function CommentManagement() {
  const [comments, setComments] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedComment, setSelectedComment] = useState(null);
  const [editingComment, setEditingComment] = useState(null);
  const [form, setForm] = useState({
    maPhong: "",
    maNguoiBinhLuan: "",
    ngayBinhLuan: "",
    noiDung: "",
    saoBinhLuan: 5,
  });

  const fetchComments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await commentAPI.getAll();
      setComments(getCommentList(response));
    } catch (err) {
      setError(String(getCommentError(err)));
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const normalizedKeyword = keyword.trim().toLocaleLowerCase("vi");

  const filteredComments = useMemo(() => {
    if (!normalizedKeyword) return comments;

    return comments.filter((comment) => {
      const searchable = [
        getCommentId(comment),
        comment.maPhong,
        comment.maNguoiBinhLuan,
        comment.noiDung,
        comment.saoBinhLuan,
      ]
        .filter((value) => value !== null && value !== undefined)
        .join(" ")
        .toLocaleLowerCase("vi");

      return searchable.includes(normalizedKeyword);
    });
  }, [comments, normalizedKeyword]);

  const total = filteredComments.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pageComments = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredComments.slice(start, start + PAGE_SIZE);
  }, [filteredComments, safePage]);

  const averageRating = useMemo(() => {
    if (!comments.length) return "0.0";

    const validRatings = comments
      .map((comment) => Number(comment.saoBinhLuan))
      .filter((rating) => Number.isFinite(rating) && rating > 0);

    if (!validRatings.length) return "0.0";

    const average =
      validRatings.reduce((sum, rating) => sum + rating, 0) /
      validRatings.length;

    return average.toFixed(1);
  }, [comments]);

  const rangeStart = total === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, total);

  const openEdit = (comment) => {
    setError("");
    setNotice("");
    setEditingComment(comment);

    setForm({
      maPhong: comment.maPhong ?? "",
      maNguoiBinhLuan: comment.maNguoiBinhLuan ?? "",
      ngayBinhLuan: comment.ngayBinhLuan
        ? String(comment.ngayBinhLuan).slice(0, 10)
        : "",
      noiDung: comment.noiDung ?? "",
      saoBinhLuan: comment.saoBinhLuan ?? 5,
    });
  };

  const closeEdit = () => {
    if (saving) return;
    setEditingComment(null);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!editingComment) return;

    if (!form.noiDung.trim()) {
      setError("Vui lòng nhập nội dung bình luận.");
      return;
    }

    const id = getCommentId(editingComment);
    if (id == null) {
      setError("Không tìm thấy ID bình luận nên không thể cập nhật.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        id: Number(id),
        maPhong: Number(form.maPhong),
        maNguoiBinhLuan: Number(form.maNguoiBinhLuan),
        ngayBinhLuan: form.ngayBinhLuan,
        noiDung: form.noiDung.trim(),
        saoBinhLuan: Number(form.saoBinhLuan),
      };

      await commentAPI.update(id, payload);

      setEditingComment(null);
      setNotice("Cập nhật bình luận thành công.");
      await fetchComments();
    } catch (err) {
      setError(String(getCommentError(err)));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (comment) => {
    const id = getCommentId(comment);

    if (id == null) {
      setError("Không tìm thấy ID bình luận nên không thể xóa.");
      return;
    }

    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa bình luận #${id} không?`,
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      await commentAPI.remove(id);
      setNotice(`Đã xóa bình luận #${id} thành công.`);
      await fetchComments();
    } catch (err) {
      setError(String(getCommentError(err)));
    }
  };

  const handleRefresh = async () => {
    setNotice("");
    await fetchComments();
  };

  return (
    <>
      <style>{COMMENT_PAGE_CSS}</style>

      <main className="cm-page">
        <div className="cm-heading">
          <div>
            <div className="cm-breadcrumb">
              ADMIN <span>/</span> QUẢN LÝ
            </div>
            <h1>Quản lý bình luận</h1>
            <p>Quản lý đánh giá và nhận xét của khách hàng trên Airbnb.</p>
          </div>

          <button
            className="cm-btn cm-btn-light"
            onClick={handleRefresh}
            disabled={loading}
          >
            <i className={`fa-solid fa-rotate ${loading ? "cm-spin" : ""}`} />
            Làm mới dữ liệu
          </button>
        </div>

        <div className="cm-stats">
          <article className="cm-stat">
            <div className="cm-stat-icon cm-icon-blue">
              <i className="fa-regular fa-comments" />
            </div>
            <div>
              <span>Tổng bình luận</span>
              <strong>{loading ? "—" : comments.length}</strong>
            </div>
          </article>

          <article className="cm-stat">
            <div className="cm-stat-icon cm-icon-orange">
              <i className="fa-solid fa-star" />
            </div>
            <div>
              <span>Đánh giá trung bình</span>
              <strong>{loading ? "—" : `${averageRating}/5`}</strong>
            </div>
          </article>

          <article className="cm-stat">
            <div className="cm-stat-icon cm-icon-green">
              <i className="fa-solid fa-filter" />
            </div>
            <div>
              <span>Kết quả tìm kiếm</span>
              <strong>{loading ? "—" : total}</strong>
            </div>
          </article>
        </div>

        <section className="cm-panel">
          <div className="cm-panel-head">
            <div>
              <h2>Danh sách bình luận</h2>
              <p>Xem nội dung, đánh giá và quản lý bình luận của khách hàng.</p>
            </div>
            <button
              className="cm-btn cm-btn-light"
              onClick={handleRefresh}
              disabled={loading}
            >
              <i className="fa-solid fa-arrows-rotate" />
              Cập nhật
            </button>
          </div>

          <div className="cm-toolbar">
            <label className="cm-search">
              <i className="fa-solid fa-magnifying-glass" />
              <input
                value={keyword}
                onChange={(event) => {
                  setKeyword(event.target.value);
                  setPage(1);
                }}
                placeholder="Tìm mã bình luận, mã phòng, người dùng hoặc nội dung..."
              />
            </label>
            <span className="cm-count">{total} kết quả</span>
          </div>

          {notice && (
            <div className="cm-alert cm-alert-success">
              <i className="fa-solid fa-circle-check" />
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Đóng">
                ×
              </button>
            </div>
          )}

          {error && (
            <div className="cm-alert cm-alert-error">
              <i className="fa-solid fa-circle-exclamation" />
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Đóng">
                ×
              </button>
            </div>
          )}

          <div className="cm-table-wrap">
            <table className="cm-table">
              <thead>
                <tr>
                  <th>MÃ BÌNH LUẬN</th>
                  <th>MÃ PHÒNG</th>
                  <th>NGƯỜI BÌNH LUẬN</th>
                  <th>NGÀY BÌNH LUẬN</th>
                  <th>ĐÁNH GIÁ</th>
                  <th>NỘI DUNG</th>
                  <th>THAO TÁC</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7">
                      <div className="cm-empty">
                        <span className="cm-loader" />
                        Đang tải danh sách bình luận...
                      </div>
                    </td>
                  </tr>
                ) : filteredComments.length === 0 ? (
                  <tr>
                    <td colSpan="7">
                      <div className="cm-empty">
                        <i className="fa-regular fa-folder-open" />
                        <strong>Không tìm thấy bình luận</strong>
                        <span>Thử thay đổi từ khóa hoặc làm mới dữ liệu.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pageComments.map((comment, index) => {
                    const id = getCommentId(comment);
                    const rating = Number(comment.saoBinhLuan) || 0;

                    return (
                      <tr key={id ?? `${comment.maPhong}-${index}`}>
                        <td>
                          <span className="cm-id">#{id ?? "—"}</span>
                        </td>

                        <td>
                          <span className="cm-room">
                            #{comment.maPhong ?? "—"}
                          </span>
                        </td>

                        <td>
                          <div className="cm-user">
                            <div className="cm-avatar">
                              {String(comment.maNguoiBinhLuan ?? "?")
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                            <div>
                              <strong>
                                Người dùng #{comment.maNguoiBinhLuan ?? "—"}
                              </strong>
                              <span>Mã tài khoản</span>
                            </div>
                          </div>
                        </td>

                        <td className="cm-date">
                          {formatDate(comment.ngayBinhLuan)}
                        </td>

                        <td>
                          <span className="cm-rating">
                            <i className="fa-solid fa-star" />
                            {rating}/5
                          </span>
                        </td>

                        <td>
                          <div
                            className="cm-content"
                            title={comment.noiDung || ""}
                          >
                            {comment.noiDung || "Không có nội dung"}
                          </div>
                        </td>

                        <td>
                          <div className="cm-actions">
                            <button
                              className="cm-icon-btn cm-view"
                              title="Xem chi tiết"
                              onClick={() => setSelectedComment(comment)}
                            >
                              <i className="fa-regular fa-eye" />
                            </button>
                            <button
                              className="cm-icon-btn cm-edit"
                              title="Chỉnh sửa"
                              onClick={() => openEdit(comment)}
                            >
                              <i className="fa-regular fa-pen-to-square" />
                            </button>
                            <button
                              className="cm-icon-btn cm-delete"
                              title="Xóa bình luận"
                              onClick={() => handleDelete(comment)}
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

          {!loading && total > 0 && (
            <div className="cm-pagination">
              <span className="cm-pagination-info">
                Hiển thị {rangeStart}–{rangeEnd} trong tổng số {total} bình luận
              </span>

              <div className="cm-page-buttons">
                <button
                  disabled={safePage <= 1}
                  onClick={() => setPage(1)}
                  title="Trang đầu"
                >
                  <i className="fa-solid fa-angles-left" />
                </button>
                <button
                  disabled={safePage <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  <i className="fa-solid fa-angle-left" />
                </button>
                <button className="cm-current">{safePage}</button>
                <button
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  <i className="fa-solid fa-angle-right" />
                </button>
                <button
                  disabled={safePage >= totalPages}
                  onClick={() => setPage(totalPages)}
                  title="Trang cuối"
                >
                  <i className="fa-solid fa-angles-right" />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {selectedComment && (
        <div className="cm-overlay" onClick={() => setSelectedComment(null)}>
          <section className="cm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cm-modal-head">
              <div>
                <h2>Chi tiết bình luận #{getCommentId(selectedComment)}</h2>
                <p>Thông tin bình luận được lấy từ hệ thống.</p>
              </div>
              <button
                className="cm-close"
                onClick={() => setSelectedComment(null)}
                aria-label="Đóng"
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            <div className="cm-detail-grid">
              <div className="cm-detail-item">
                <small>MÃ BÌNH LUẬN</small>
                <strong>#{getCommentId(selectedComment) ?? "—"}</strong>
              </div>
              <div className="cm-detail-item">
                <small>MÃ PHÒNG</small>
                <strong>#{selectedComment.maPhong ?? "—"}</strong>
              </div>
              <div className="cm-detail-item">
                <small>MÃ NGƯỜI BÌNH LUẬN</small>
                <strong>#{selectedComment.maNguoiBinhLuan ?? "—"}</strong>
              </div>
              <div className="cm-detail-item">
                <small>NGÀY BÌNH LUẬN</small>
                <strong>{formatDate(selectedComment.ngayBinhLuan)}</strong>
              </div>
              <div className="cm-detail-item">
                <small>ĐÁNH GIÁ</small>
                <strong>
                  <span className="cm-rating">
                    <i className="fa-solid fa-star" />
                    {selectedComment.saoBinhLuan ?? 0}/5 sao
                  </span>
                </strong>
              </div>
            </div>

            <div className="cm-detail-content">
              <small>NỘI DUNG BÌNH LUẬN</small>
              <div>
                {selectedComment.noiDung || "Không có nội dung bình luận."}
              </div>
            </div>

            <div className="cm-modal-actions">
              <button
                className="cm-btn cm-btn-primary"
                onClick={() => setSelectedComment(null)}
              >
                Đóng
              </button>
            </div>
          </section>
        </div>
      )}

      {editingComment && (
        <div className="cm-overlay">
          <form className="cm-modal" onSubmit={handleSave}>
            <div className="cm-modal-head">
              <div>
                <h2>Chỉnh sửa bình luận</h2>
                <p>Đang cập nhật bình luận #{getCommentId(editingComment)}</p>
              </div>
              <button
                type="button"
                className="cm-close"
                onClick={closeEdit}
                aria-label="Đóng"
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            <div className="cm-form">
              <div className="cm-field">
                <label>Mã phòng</label>
                <input
                  type="number"
                  min="1"
                  value={form.maPhong}
                  onChange={(e) =>
                    setForm({ ...form, maPhong: e.target.value })
                  }
                  required
                />
              </div>

              <div className="cm-field">
                <label>Mã người bình luận</label>
                <input
                  type="number"
                  min="1"
                  value={form.maNguoiBinhLuan}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      maNguoiBinhLuan: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="cm-field">
                <label>Ngày bình luận</label>
                <input
                  type="date"
                  value={form.ngayBinhLuan}
                  onChange={(e) =>
                    setForm({ ...form, ngayBinhLuan: e.target.value })
                  }
                  required
                />
              </div>

              <div className="cm-field">
                <label>Số sao đánh giá</label>
                <select
                  value={form.saoBinhLuan}
                  onChange={(e) =>
                    setForm({ ...form, saoBinhLuan: e.target.value })
                  }
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <option key={star} value={star}>
                      {star} sao
                    </option>
                  ))}
                </select>
              </div>

              <div className="cm-field cm-field-full">
                <label>Nội dung bình luận</label>
                <textarea
                  value={form.noiDung}
                  onChange={(e) =>
                    setForm({ ...form, noiDung: e.target.value })
                  }
                  placeholder="Nhập nội dung bình luận..."
                  required
                />
              </div>
            </div>

            <div className="cm-modal-actions">
              <button
                type="button"
                className="cm-btn cm-btn-light"
                onClick={closeEdit}
                disabled={saving}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="cm-btn cm-btn-primary"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <i className="fa-solid fa-spinner cm-spin" />
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-floppy-disk" />
                    Lưu thay đổi
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
