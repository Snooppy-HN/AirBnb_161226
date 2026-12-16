import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import useRedux from "../customhooks/useRedux";
import PasswordField from "../components/PasswordField";
import FacebookLogin from "@inkarnaterpg/react-facebook-login/render-props";
import { registerApi, facebookLoginApi } from "../redux/reducer/userReducer";

const RegisterPage = () => {
  const { dispatch } = useRedux();
  const navigate = useNavigate();

  const FormikRegister = useFormik({
    initialValues: {
      name: "",
      email: "",
      phone: "",
      birthday: "",
      gender: null,
      password: "",
      passwordConfirm: "",
      acceptedTerms: false,
    },

    validationSchema: Yup.object({
      name: Yup.string()
        .trim()
        .required("Họ tên không được để trống")
        .matches(
          /^(?!.*\d)(?!.* {2,})[\p{L}]+(?: [\p{L}]+)*$/u,
          "Họ tên phải là kí tự chữ",
        ),

      email: Yup.string()
        .trim()
        .required("Email không được để trống")
        .email("Email không hợp lệ"),

      phone: Yup.string()
        .trim()
        .required("Số điện thoại không được để trống")
        .matches(
          /^(\+84|0)\d{9}$/,
          "Số điện thoại phải có 10 số và bắt đầu bằng số 0 hoặc +84",
        ),

      birthday: Yup.string().required("Vui lòng chọn ngày sinh"),

      gender: Yup.boolean().nullable().required("Vui lòng chọn giới tính"),

      password: Yup.string()
        .required("Mật khẩu không được để trống")
        .matches(
          /^(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.*[0-9])(?=.*[a-z]).{8,}$/,
          "Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt",
        ),

      passwordConfirm: Yup.string()
        .required("Vui lòng nhập lại mật khẩu")
        .oneOf([Yup.ref("password")], "Mật khẩu nhập lại không khớp"),

      acceptedTerms: Yup.boolean().oneOf(
        [true],
        "Bạn cần đồng ý với điều khoản sử dụng",
      ),
    }),

    onSubmit: async (values, { setStatus, setFieldError }) => {
      setStatus(null);

      const userData = {
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        phone: values.phone.trim(),
        birthday: values.birthday,
        gender: values.gender,
      };

      try {
        const result = await dispatch(registerApi(userData));

        console.log("Kết quả đăng ký:", result);

        navigate("/login", {
          replace: true,
          state: {
            email: userData.email,
            message: "Đăng ký tài khoản thành công! Vui lòng đăng nhập.",
          },
        });
      } catch (error) {
        const errorMessage =
          error.message || "Đăng ký thất bại. Vui lòng thử lại!";

        setStatus({ error: errorMessage });

        if (errorMessage.toLowerCase().includes("email")) {
          setFieldError("email", errorMessage);
        }

        console.log("Đăng ký thất bại:", errorMessage);
      }
    },
  });

  const responseFacebook = async (response) => {
    FormikRegister.setStatus(null);

    if (!response?.accessToken) {
      FormikRegister.setStatus({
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
      FormikRegister.setStatus({
        error: error.message || "Đăng ký bằng Facebook thất bại!",
      });
    }
  };

  return (
    <main className="container-fluid p-0">
      <div className="row g-0 register-page-row">
        <section
          className="col-lg-6 position-relative overflow-hidden text-white register-visual"
          aria-label="Giới thiệu Airbnb"
        >
          <div className="register-caption position-absolute">
            <h2>Khám phá thế giới cùng Airbnb</h2>

            <p>Những trải nghiệm tuyệt vời bắt đầu từ một tài khoản.</p>

            <div className="register-hero-bar bg-danger rounded-pill" />
          </div>
        </section>

        <section className="col-lg-6 position-relative overflow-hidden d-flex flex-column align-items-center justify-content-center bg-white px-4 px-xl-5 py-5 register-form-wrap">
          <div className="register-decoration register-decoration-top position-absolute rounded-circle bg-danger-subtle opacity-50" />

          <div className="register-decoration register-decoration-bottom position-absolute rounded-circle bg-danger-subtle opacity-50" />

          <Link
            to="/login"
            className="btn btn-outline-secondary rounded-pill px-4 py-2 position-absolute top-0 end-0 m-4 z-2"
          >
            Đăng nhập
          </Link>

          <form
            className="register-form position-relative mt-4"
            onSubmit={FormikRegister.handleSubmit}
          >
            <h1 className="register-title mb-2">Tạo tài khoản</h1>

            <p className="register-lead mb-4">
              Chưa có tài khoản? Tạo tài khoản để đặt phòng, lưu yêu thích và
              khám phá nhiều hơn.
            </p>

            {FormikRegister.status?.error && (
              <div className="alert alert-danger rounded-3" role="alert">
                {FormikRegister.status.error}
              </div>
            )}

            <div className="position-relative mb-3">
              <i
                className="fa-solid fa-user register-field-icon"
                aria-hidden="true"
              />

              <input
                className="form-control register-control"
                id="regName"
                name="name"
                type="text"
                placeholder="Họ và tên"
                autoComplete="name"
                value={FormikRegister.values.name}
                onChange={FormikRegister.handleChange}
                onBlur={FormikRegister.handleBlur}
              />
              
              {FormikRegister.touched.name && FormikRegister.errors.name && (
                <p className="small text-danger mb-0">
                  {FormikRegister.errors.name}
                </p>
              )}
            </div>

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
                value={FormikRegister.values.email}
                onChange={FormikRegister.handleChange}
                onBlur={FormikRegister.handleBlur}
              />
              {FormikRegister.touched.email && FormikRegister.errors.email && (
                <p className="small text-danger mb-0">
                  {FormikRegister.errors.email}
                </p>
              )}
            </div>

            <div className="position-relative mb-3">
              <i
                className="fa-solid fa-phone register-field-icon"
                aria-hidden="true"
              />
              <input
                className="form-control register-control"
                id="phone"
                name="phone"
                type="tel"
                placeholder="Số điện thoại"
                autoComplete="tel"
                value={FormikRegister.values.phone}
                onChange={FormikRegister.handleChange}
                onBlur={FormikRegister.handleBlur}
              />
              {FormikRegister.touched.phone && FormikRegister.errors.phone && (
                <p className="small text-danger mb-0">
                  {FormikRegister.errors.phone}
                </p>
              )}
            </div>

            <div className="row g-3 mb-3">
              <div className="col-6 col-sm-6">
                <div className="position-relative">
                  <i
                    className="fa-solid fa-calendar-days register-field-icon"
                    aria-hidden="true"
                  />

                  <input
                    className="form-control register-control"
                    id="birthday"
                    name="birthday"
                    type="date"
                    aria-label="Ngày sinh"
                    value={FormikRegister.values.birthday}
                    onChange={FormikRegister.handleChange}
                    onBlur={FormikRegister.handleBlur}
                  />
                </div>

                {FormikRegister.touched.birthday &&
                  FormikRegister.errors.birthday && (
                    <p className="small text-danger mb-0">
                      {FormikRegister.errors.birthday}
                    </p>
                  )}
              </div>

              <div className="col-6 col-sm-6">
                <div className="d-flex gap-2">
                  <input
                    type="radio"
                    className="btn-check"
                    name="gender"
                    id="genderMale"
                    checked={FormikRegister.values.gender === true}
                    onChange={() =>
                      FormikRegister.setFieldValue("gender", true)
                    }
                    onBlur={FormikRegister.handleBlur}
                    autoComplete="off"
                  />
                  <label
                    className="btn btn-outline-secondary flex-fill gender-option"
                    htmlFor="genderMale"
                  >
                    <i className="fa-solid fa-mars me-2" />
                    Nam
                  </label>

                  <input
                    type="radio"
                    className="btn-check"
                    name="gender"
                    id="genderFemale"
                    checked={FormikRegister.values.gender === false}
                    onChange={() =>
                      FormikRegister.setFieldValue("gender", false)
                    }
                    onBlur={FormikRegister.handleBlur}
                    autoComplete="off"
                  />
                  <label
                    className="btn btn-outline-secondary flex-fill gender-option"
                    htmlFor="genderFemale"
                  >
                    <i className="fa-solid fa-venus me-2" />
                    Nữ
                  </label>
                </div>
                {FormikRegister.touched.gender &&
                  FormikRegister.errors.gender && (
                    <p className="small text-danger mb-0">
                      {FormikRegister.errors.gender}
                    </p>
                  )}
              </div>
            </div>

            <PasswordField
              id="regPassword"
              name="password"
              placeholder="Mật khẩu"
              autoComplete="new-password"
              value={FormikRegister.values.password}
              onChange={FormikRegister.handleChange}
              onBlur={FormikRegister.handleBlur}
              error={
                FormikRegister.touched.password &&
                FormikRegister.errors.password
              }
            />

            <PasswordField
              id="regPassword2"
              name="passwordConfirm"
              placeholder="Nhập lại mật khẩu"
              autoComplete="new-password"
              value={FormikRegister.values.passwordConfirm}
              onChange={FormikRegister.handleChange}
              onBlur={FormikRegister.handleBlur}
              error={
                FormikRegister.touched.passwordConfirm &&
                FormikRegister.errors.passwordConfirm
              }
            />

            <div className="form-check d-flex align-items-start gap-2 ps-0 my-3">
              <input
                className="form-check-input register-check ms-0 mt-1 flex-shrink-0"
                type="checkbox"
                id="regTerms"
                name="acceptedTerms"
                checked={FormikRegister.values.acceptedTerms}
                onChange={FormikRegister.handleChange}
                onBlur={FormikRegister.handleBlur}
              />
              <label
                className="form-check-label small text-secondary"
                htmlFor="regTerms"
              >
                Bằng việc tạo tài khoản, bạn đồng ý với{" "}
                <a className="register-link" href="#">
                  Điều khoản sử dụng
                </a>{" "}
                và{" "}
                <a className="register-link" href="#">
                  Chính sách bảo mật
                </a>
                .
              </label>
            </div>

            {FormikRegister.touched.acceptedTerms &&
              FormikRegister.errors.acceptedTerms && (
                <p className="small text-danger mb-2">
                  {FormikRegister.errors.acceptedTerms}
                </p>
              )}

            <button className="btn register-submit w-100" type="submit">
              Đăng ký
            </button>

            <div className="d-flex align-items-center gap-3 my-4 text-secondary small">
              <hr className="flex-grow-1 my-0" />

              <span className="text-nowrap">Hoặc đăng ký bằng</span>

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

            <p className="text-center small text-secondary mt-4 mb-0">
              Bạn đã có tài khoản?{" "}
              <Link className="register-link fw-semibold" to="/login">
                Đăng nhập
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
};

export default RegisterPage;
