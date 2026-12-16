import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import useRedux from "../customhooks/useRedux";
import PasswordField from "../components/PasswordField";
import FacebookLogin from "@inkarnaterpg/react-facebook-login/render-props";
import { loginApi, facebookLoginApi } from "../redux/reducer/userReducer";

const LoginPage = () => {
  const { dispatch } = useRedux();
  const navigate = useNavigate();
  const location = useLocation();

  const FormikLogin = useFormik({
    initialValues: {
      email: location.state?.email || "",
      password: "",
    },

    validationSchema: Yup.object({
      email: Yup.string()
        .trim()
        .required("Email không được để trống")
        .email("Email không hợp lệ"),

      password: Yup.string().required("Mật khẩu không được để trống"),
    }),

    onSubmit: async (values, { setStatus }) => {
      setStatus(null);

      try {
        const userInfo = await dispatch(
          loginApi({
            email: values.email.trim(),
            password: values.password,
          }),
        );

        console.log("Đăng nhập thành công:", userInfo);

        if (userInfo.role === "ADMIN") {
          navigate("/admin", { replace: true });
        } else {
          navigate("/profile", { replace: true });
        }
      } catch (error) {
        setStatus({
          error: error.message || "Đăng nhập thất bại. Vui lòng thử lại!",
        });

        console.log("Đăng nhập thất bại:", error.message);
      }
    },
  });

  const responseFacebook = async (response) => {
    FormikLogin.setStatus(null);

    if (!response?.accessToken) {
      FormikLogin.setStatus({
        error:
          response?.status === "unknown"
            ? "Bạn đã hủy đăng nhập Facebook hoặc chưa cấp quyền."
            : "Không lấy được Facebook Access Token!",
      });
      return;
    }

    try {
      const userInfo = await dispatch(facebookLoginApi(response.accessToken));

      navigate(userInfo.role === "ADMIN" ? "/admin" : "/profile", {
        replace: true,
      });
    } catch (error) {
      FormikLogin.setStatus({
        error: error.message || "Đăng nhập bằng Facebook thất bại!",
      });
    }
  };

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

          <form
            className="register-form login-form position-relative mt-4"
            onSubmit={FormikLogin.handleSubmit}
          >
            <h1 className="register-title mb-2">Đăng nhập</h1>

            <p className="register-lead mb-4">
              Chào mừng bạn quay trở lại! Đăng nhập để tiếp tục hành trình khám
              phá và quản lý những nơi lưu trú yêu thích.
            </p>

            {location.state?.message && (
              <div className="alert alert-success" role="alert">
                {location.state.message}
              </div>
            )}

            {FormikLogin.status?.error && (
              <div className="alert alert-danger" role="alert">
                {FormikLogin.status.error}
              </div>
            )}

            <div className="position-relative mb-3">
              <i
                className="fa-solid fa-envelope register-field-icon"
                aria-hidden="true"
              />

              <input
                className="form-control register-control"
                id="regEmail"
                name="email"
                type="email"
                placeholder="Email"
                autoComplete="email"
                value={FormikLogin.values.email}
                onChange={FormikLogin.handleChange}
                onBlur={FormikLogin.handleBlur}
              />

              {FormikLogin.touched.email && FormikLogin.errors.email && (
                <p className="small text-danger mb-0">
                  {FormikLogin.errors.email}
                </p>
              )}
            </div>

            <PasswordField
              id="loginPassword"
              name="password"
              placeholder="Mật khẩu"
              autoComplete="current-password"
              value={FormikLogin.values.password}
              onChange={FormikLogin.handleChange}
              onBlur={FormikLogin.handleBlur}
              error={
                FormikLogin.touched.password && FormikLogin.errors.password
              }
            />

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

            <button className="btn register-submit w-100" type="submit">
              Đăng nhập
            </button>

            <div className="d-flex align-items-center gap-3 my-4 text-secondary small">
              <hr className="flex-grow-1 my-0" />

              <span className="text-nowrap">Hoặc</span>

              <hr className="flex-grow-1 my-0" />
            </div>

            <div className="d-flex justify-content-center gap-3">
              <button
                type="button"
                className="btn register-social d-flex align-items-center justify-content-center"
                aria-label="Đăng ký bằng Google"
              >
                <svg width="22" height="22" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
                  />
                </svg>
              </button>

              <button
                type="button"
                className="btn register-social d-flex align-items-center justify-content-center"
                aria-label="Đăng ký bằng Apple"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#111">
                  <path d="M16.4 12.6c0-2 1.6-2.9 1.7-3-1-1.4-2.4-1.6-2.9-1.6-1.2-.1-2.4.7-3 .7s-1.6-.7-2.6-.7c-1.4 0-2.6.8-3.3 2-1.4 2.4-.4 6 1 8 .7 1 1.5 2 2.5 2 1 0 1.4-.6 2.6-.6s1.5.6 2.6.6 1.8-1 2.4-2c.8-1.1 1.1-2.2 1.1-2.3 0 0-2.1-.8-2.1-3.1ZM14.5 6.5c.5-.7.9-1.6.8-2.5-.8 0-1.7.5-2.3 1.2-.5.6-.9 1.5-.8 2.4.9.1 1.8-.4 2.3-1.1Z" />
                </svg>
              </button>

              <FacebookLogin
                appId="1088597931155576"
                autoLoad={false}
                version="27.0"
                responseType="token"
                fields="name,email,picture"
                scope="public_profile,email"
                callback={responseFacebook}
                onFailure={() =>
                  FormikRegister.setStatus({
                    error: "Không thể kết nối với Facebook. Vui lòng thử lại!",
                  })
                }
                render={(renderProps) => (
                  <button
                    type="button"
                    className="btn register-social d-flex align-items-center justify-content-center"
                    aria-label="Đăng ký bằng Facebook"
                    onClick={renderProps.onClick}
                    disabled={renderProps.isDisabled}
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="#1877F2"
                    >
                      <path d="M14 8h2.2V5h-2.7C11 5 10 6.5 10 8.5V10H8v3h2v7h3v-7h2.3l.5-3H13V8.7c0-.5.2-.7 1-.7Z" />
                    </svg>
                  </button>
                )}
              />
            </div>

            <div className="d-flex align-items-center gap-3 my-4 text-secondary small">
              <hr className="flex-grow-1 my-0" />

              <span className="text-nowrap">Bạn chưa có tài khoản? </span>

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
