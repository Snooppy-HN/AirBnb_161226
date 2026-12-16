import React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import useRedux from "../customhooks/useRedux";
import PasswordField from "../components/PasswordField";
import { updateUserProfileApi } from "../redux/reducer/userReducer";

const EditProfile = () => {
  const { rootState, dispatch } = useRedux();

  const userLogin = rootState.userReducer.userLogin;
  const userProfile = rootState.userReducer.userProfile;
  const profile = userProfile.id ? userProfile : userLogin;

  const FormikEdit = useFormik({
    enableReinitialize: true,

    initialValues: {
      name: profile.name || "",
      email: profile.email || "",
      phone: profile.phone || "",
      birthday: profile.birthday?.slice(0, 10) || "",
      gender: typeof profile.gender === "boolean" ? profile.gender : null,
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
    }),
    onSubmit: async (values, { setStatus, resetForm }) => {
      setStatus(null);

      const userData = {
        id: profile.id,
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        birthday: values.birthday,
        gender: values.gender,
      };

      try {
        await dispatch(updateUserProfileApi(userData));

        window.alert("Cập nhật thông tin cá nhân thành công!");

        document.querySelector('#suaHoSo [data-bs-dismiss="modal"]')?.click();
      } catch (error) {
        setStatus({
          error: error.message || "Cập nhật thông tin thất bại!",
        });
      }
    },
  });

  return (
    <div
      className="modal fade"
      id="suaHoSo"
      tabIndex={-1}
      aria-labelledby="suaHoSoLabel"
      aria-hidden="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <form
          className="modal-content"
          id="fs"
          noValidate
          onSubmit={FormikEdit.handleSubmit}
        >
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
            {FormikEdit.status?.success && (
              <div className="alert alert-success" role="alert">
                {FormikEdit.status.success}
              </div>
            )}

            {FormikEdit.status?.error && (
              <div className="alert alert-danger" role="alert">
                {FormikEdit.status.error}
              </div>
            )}

            <div className="mb-3">
              <label className="form-label fw-semibold" htmlFor="hoTen">
                Họ tên
              </label>

              <input
                id="name"
                name="name"
                type="text"
                className="form-control"
                value={FormikEdit.values.name}
                onChange={FormikEdit.handleChange}
                onBlur={FormikEdit.handleBlur}
              />

              {FormikEdit.touched.name && FormikEdit.errors.name && (
                <p className="small text-danger mb-0">
                  {FormikEdit.errors.name}
                </p>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold" htmlFor="em">
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                className="form-control"
                value={FormikEdit.values.email}
                onChange={FormikEdit.handleChange}
                onBlur={FormikEdit.handleBlur}
              />

              {FormikEdit.touched.email && FormikEdit.errors.email && (
                <p className="small text-danger mb-0">
                  {FormikEdit.errors.email}
                </p>
              )}
            </div>

            <div className="mt-3 mb-3">
              <label className="form-label fw-semibold" htmlFor="sd">
                Số điện thoại
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                className="form-control"
                value={FormikEdit.values.phone}
                onChange={FormikEdit.handleChange}
                onBlur={FormikEdit.handleBlur}
              />

              {FormikEdit.touched.phone && FormikEdit.errors.phone && (
                <p className="small text-danger mb-0">
                  {FormikEdit.errors.phone}
                </p>
              )}
            </div>

            <div className="row g-3 mb-3">
              <div className="col-6 ">
                <label className="form-label fw-semibold" htmlFor="ns">
                  Ngày sinh
                </label>

                <input
                  id="birthday"
                  name="birthday"
                  type="date"
                  className="form-control"
                  value={FormikEdit.values.birthday}
                  onChange={FormikEdit.handleChange}
                  onBlur={FormikEdit.handleBlur}
                />

                {FormikEdit.touched.birthday && FormikEdit.errors.birthday && (
                  <p className="small text-danger mb-0">
                    {FormikEdit.errors.birthday}
                  </p>
                )}
              </div>

              <div className="col-6 ps-5">
                <label className="form-label fw-semibold d-block">
                  Giới tính
                </label>

                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="gender"
                    id="nam"
                    checked={FormikEdit.values.gender === true}
                    onChange={() => FormikEdit.setFieldValue("gender", true)}
                    onBlur={FormikEdit.handleBlur}
                  />

                  <label className="form-check-label" htmlFor="nam">
                    Nam
                  </label>
                </div>

                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="gender"
                    id="nu"
                    checked={FormikEdit.values.gender === false}
                    onChange={() => FormikEdit.setFieldValue("gender", false)}
                    onBlur={FormikEdit.handleBlur}
                  />

                  <label className="form-check-label" htmlFor="nu">
                    Nữ
                  </label>
                </div>

                {FormikEdit.touched.gender && FormikEdit.errors.gender && (
                  <p className="small text-danger mb-0">
                    {FormikEdit.errors.gender}
                  </p>
                )}
              </div>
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

            <button
              type="submit"
              className="btn btn-ab px-4"
              disabled={FormikEdit.isSubmitting}
            >
              {FormikEdit.isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;
