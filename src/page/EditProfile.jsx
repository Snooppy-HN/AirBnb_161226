import React from "react";

const EditProfile = () => {
  return (
    <div
      className="modal fade"
      id="suaHoSo"
      tabIndex={-1}
      aria-labelledby="suaHoSoLabel"
      aria-hidden="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <form className="modal-content" id="fs" noValidate>
          <div className="modal-header">
            <h5 className="modal-title fw-bold" id="suaHoSoLabel">
              Chỉnh sửa hồ sơ
            </h5>

            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Đóng"
            />
          </div>

          <div className="modal-body">
            <div className="mb-3">
              <label className="form-label fw-semibold" htmlFor="hoTen">
                Họ tên
              </label>

              <input
                id="hoTen"
                name="hoTen"
                type="text"
                className="form-control"
                defaultValue="Du Nguyễn"
                required
              />

              <p className="small text-danger mb-0" />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold" htmlFor="em">
                Email
              </label>

              <input
                id="em"
                name="email"
                type="email"
                className="form-control"
                defaultValue="du@example.com"
                required
              />

              <p className="small text-danger mb-0" />
            </div>

            <div className="mt-3 mb-3">
              <label className="form-label fw-semibold" htmlFor="sd">
                Số điện thoại
              </label>

              <input
                id="sd"
                name="soDienThoai"
                type="tel"
                className="form-control"
                defaultValue="0901234567"
              />

              <p className="small text-danger mb-0" />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-6 ">
                <label className="form-label fw-semibold" htmlFor="ns">
                  Ngày sinh
                </label>

                <input
                  id="ns"
                  name="ngaySinh"
                  type="date"
                  className="form-control"
                  defaultValue="1995-01-01"
                />
              </div>

              <div className="col-6 ps-5">
                <label className="form-label fw-semibold d-block">
                  Giới tính
                </label>

                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="gt"
                    id="nam"
                    value="Nam"
                    defaultChecked
                  />

                  <label className="form-check-label" htmlFor="nam">
                    Nam
                  </label>
                </div>

                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="gt"
                    id="nu"
                    value="Nữ"
                  />

                  <label className="form-check-label" htmlFor="nu">
                    Nữ
                  </label>
                </div>
              </div>
            </div>

            <div className="mb-3 mt-2">
              <label className="form-label fw-semibold" htmlFor="sd">
                Mật khẩu
              </label>

              <input
                id="regPassword"
                name="password"
                type="password"
                className="form-control"
                placeholder="Mật khẩu mới"
              />

              <p className="small text-danger mb-0" />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline-ink"
              data-bs-dismiss="modal"
            >
              Hủy
            </button>

            <button type="submit" className="btn btn-ab px-4">
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;
