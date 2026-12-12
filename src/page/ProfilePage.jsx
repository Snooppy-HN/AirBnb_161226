import React from "react";
import { Link } from "react-router-dom";
import EditProfile from "./EditProfile";

const ProfilePage = () => {
  return (
    <>
      <main className="container py-5">
        <div className="row g-5">
          <aside className="col-lg-4">
            <div className="profile-card">
              <div className="avatar-large">D</div>

              <div className="text-center mt-3">
                <Link to="/edit-profile" className="profile-link link-dark">
                  Cập nhật ảnh
                </Link>
              </div>

              <hr className="my-4" />

              <div className="mb-3">
                <div className="fs-4">
                  <i className="fa-solid fa-user-check"></i>
                </div>

                <h2 className="h6 fw-bold mt-2">Xác minh danh tính</h2>

                <p className="small text-secondary">
                  Xác thực danh tính của bạn với huy hiệu xác minh danh tính.
                </p>

                <button className="btn btn-outline-dark btn-sm px-4">
                  Nhận huy hiệu
                </button>
              </div>

              <hr className="my-4" />

              <h2 className="h5 fw-bold">Du đã xác nhận</h2>

              <p className="small mb-0">✓　Địa chỉ email</p>
            </div>
          </aside>

          <section className="col-lg-8">
            <div className="d-flex justify-content-between align-items-start gap-3">
              <div>
                <h1 className="h2 fw-bold mb-1">Xin chào, tôi là Du</h1>

                <p className="text-secondary small">
                  Bắt đầu tham gia vào 2021
                </p>
              </div>

              <button
                type="button"
                className="btn btn-outline-dark btn-sm rounded-pill"
                data-bs-toggle="modal"
                data-bs-target="#suaHoSo"
              >
                Chỉnh sửa hồ sơ
              </button>
            </div>

            <div className="py-4 border-bottom">
              <h2 className="h5 fw-bold">★ 0 đánh giá</h2>
            </div>

            <div className="py-4 border-bottom">
              <button
                type="button"
                className="btn btn-link p-0 profile-link link-dark"
                onClick={() =>
                  document
                    .getElementById("rentals")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Đánh giá của bạn
              </button>

              <p className="small text-secondary mt-2 mb-0">
                Bạn chưa có đánh giá nào.
              </p>
            </div>

            <section className="pt-4" id="rentals">
              <h2 className="h4 fw-bold mb-3">Phòng đã thuê</h2>

              <article className="rental-card">
                <Link to="/room-detail/1">
                  <img
                    src="/profile-room-1.jpg"
                    alt="Căn hộ dịch vụ tại Bình Thạnh"
                  />
                </Link>

                <div>
                  <div className="small-label">
                    Toàn bộ căn hộ dịch vụ tại Bình Thạnh
                  </div>

                  <Link to="/room-detail/1" className="link-dark">
                    <h3 className="fw-normal profile-link">
                      Romantic APT for Long-term Living@BEST Location
                    </h3>
                  </Link>

                  <p className="small text-secondary mb-1">
                    2 khách · Phòng studio · 1 giường · 1 phòng tắm
                  </p>

                  <p className="small text-secondary">
                    Wifi · Bếp · Điều hòa nhiệt độ · Máy giặt
                  </p>

                  <div className="rental-price">
                    $385 <span className="fw-normal">/ tháng</span>
                  </div>
                </div>
              </article>

              <article className="rental-card">
                <Link to="/room-detail/2">
                  <img src="/profile-room-2.jpg" alt="Căn hộ Landmark81" />
                </Link>

                <div>
                  <div className="small-label">
                    Toàn bộ căn hộ dịch vụ tại Bình Thạnh
                  </div>

                  <Link to="/room-detail/2" className="link-dark">
                    <h3 className="fw-normal profile-link">
                      Landmark81's View_Full Natural Lights COZY Apartment
                    </h3>
                  </Link>

                  <p className="small text-secondary mb-1">
                    2 khách · Phòng studio · 1 giường · 1 phòng tắm
                  </p>

                  <p className="small text-secondary">
                    Wifi · Bếp · Điều hòa nhiệt độ · Máy giặt
                  </p>

                  <div className="rental-price">
                    $396 <span className="fw-normal">/ tháng</span>
                  </div>
                </div>
              </article>
            </section>
          </section>
        </div>
      </main>

      <EditProfile />
    </>
  );
};

export default ProfilePage;
