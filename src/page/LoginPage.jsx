import React from "react";
import { Link } from "react-router-dom";

const LoginPage = () => {
  return (
    <main className="container-fluid p-0">
      <div className="row g-0 login-page-row">
        <section
          className="col-lg-6 position-relative overflow-hidden text-white register-visual"
          aria-label="Giới thiệu Airbnb"
        >
          <div className="register-caption position-absolute">
            <h2>Tìm một nơi chốn để gọi là nhà.</h2>

            <p>
              Đăng nhập để tiếp tục khám phá những địa điểm tuyệt vời và trải
              nghiệm những chuyến đi đáng nhớ.
            </p>

            <div className="register-hero-bar bg-danger rounded-pill" />
          </div>
        </section>

        <section className="col-lg-6 position-relative overflow-hidden d-flex flex-column align-items-center justify-content-center bg-white px-4 px-xl-5 py-5 register-form-wrap">
          <div className="register-decoration register-decoration-top position-absolute rounded-circle bg-danger-subtle opacity-50" />

          <div className="register-decoration register-decoration-bottom position-absolute rounded-circle bg-danger-subtle opacity-50" />

          <form className="register-form login-form position-relative mt-4">
            <h1 className="register-title mb-2">Đăng nhập</h1>

            <p className="register-lead mb-4">
              Chào mừng bạn quay trở lại! Đăng nhập để tiếp tục hành trình khám
              phá và quản lý những nơi lưu trú yêu thích.
            </p>

            <div className="position-relative mb-3">
              <i
                className="fa-solid fa-clipboard-user register-field-icon"
                aria-hidden="true"
              />

              <input
                className="form-control register-control"
                id="loginUser"
                name="username"
                type="text"
                placeholder="Tài khoản"
                autoComplete="username"
                required
              />
            </div>

            <div className="position-relative mb-3">
              <i
                className="fa-solid fa-lock register-field-icon"
                aria-hidden="true"
              />

              <input
                className="form-control register-control"
                id="loginPassword"
                name="password"
                type="password"
                placeholder="Mật khẩu"
                autoComplete="current-password"
                required
              />
            </div>

            <div className="d-flex justify-content-between align-items-center mb-4 small">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="rememberMe"
                />

                <label
                  className="form-check-label text-secondary"
                  htmlFor="rememberMe"
                >
                  Ghi nhớ đăng nhập
                </label>
              </div>

              <a href="#" className="register-link text-decoration-none">
                Quên mật khẩu?
              </a>
            </div>

            <button className="btn register-submit w-100" type="button">
              Đăng nhập
            </button>

            <div className="d-flex align-items-center gap-3 my-4 text-secondary small">
              <hr className="flex-grow-1 my-0" />

              <span className="text-nowrap">Hoặc</span>

              <hr className="flex-grow-1 my-0" />
            </div>

            <Link
              to="/register"
              className="btn btn-outline-dark w-100 rounded-pill py-3 fw-semibold"
            >
              Đăng ký <span className="ms-2">→</span>
            </Link>

            <p className="text-center small text-secondary mt-4 mb-0 login-note">
              Khi tiếp tục, bạn đồng ý với{" "}
              <a href="#" className="register-link">
                Điều khoản sử dụng
              </a>{" "}
              và{" "}
              <a href="#" className="register-link">
                Chính sách bảo mật
              </a>{" "}
              của chúng tôi.
            </p>
          </form>
        </section>
      </div>
    </main>
  );
};

export default LoginPage;
