import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

const baseSchema = {
  name: Yup.string()
    .trim()
    .required("Vui lòng nhập họ tên")
    .max(100, "Tối đa 100 ký tự"),
  email: Yup.string()
    .trim()
    .email("Email không hợp lệ")
    .required("Vui lòng nhập email"),
  phone: Yup.string().trim().required("Vui lòng nhập số điện thoại"),
  birthday: Yup.string().required("Vui lòng chọn ngày sinh"),
  role: Yup.string().required("Vui lòng chọn quyền"),
};
const createSchema = Yup.object({
  ...baseSchema,
  password: Yup.string()
    .required("Vui lòng nhập mật khẩu")
    .min(6, "Mật khẩu tối thiểu 6 ký tự"),
});
const editSchema = Yup.object(baseSchema);

export default function UserForm({ user, onSubmit, onClose, submitting }) {
  const isEdit = Boolean(user);
  const initialValues = {
    name: user?.name || "",
    email: user?.email || "",
    password: "",
    phone: user?.phone || "",
    birthday: user?.birthday ? String(user.birthday).slice(0, 10) : "",
    gender: typeof user?.gender === "boolean" ? user.gender : true,
    role: user?.role || user?.loaiNguoiDung || "USER",
  };

  return (
    <div
      className="um-modal-backdrop"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section
        className="um-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-form-title"
      >
        <header className="um-modal-head">
          <div>
            <span className="um-eyebrow">QUẢN LÝ TÀI KHOẢN</span>
            <h2 id="user-form-title">
              {isEdit ? "Chỉnh sửa người dùng" : "Thêm người dùng"}
            </h2>
          </div>
          <button
            type="button"
            className="um-icon-btn"
            onClick={onClose}
            aria-label="Đóng"
          >
            ×
          </button>
        </header>
        <Formik
          enableReinitialize
          initialValues={initialValues}
          validationSchema={isEdit ? editSchema : createSchema}
          onSubmit={(values) => onSubmit(values)}
        >
          {() => (
            <Form className="um-form">
              <div className="um-form-grid">
                <label className="um-field">
                  <span>Họ và tên *</span>
                  <Field name="name" placeholder="Nguyễn Văn A" />
                  <ErrorMessage
                    name="name"
                    component="small"
                    className="um-error"
                  />
                </label>
                <label className="um-field">
                  <span>Email *</span>
                  <Field
                    name="email"
                    type="email"
                    placeholder="email@example.com"
                  />
                  <ErrorMessage
                    name="email"
                    component="small"
                    className="um-error"
                  />
                </label>
                {!isEdit && (
                  <label className="um-field">
                    <span>Mật khẩu *</span>
                    <Field
                      name="password"
                      type="password"
                      placeholder="Tối thiểu 6 ký tự"
                    />
                    <ErrorMessage
                      name="password"
                      component="small"
                      className="um-error"
                    />
                  </label>
                )}
                <label className="um-field">
                  <span>Số điện thoại *</span>
                  <Field name="phone" placeholder="090..." />
                  <ErrorMessage
                    name="phone"
                    component="small"
                    className="um-error"
                  />
                </label>
                <label className="um-field">
                  <span>Ngày sinh *</span>
                  <Field name="birthday" type="date" />
                  <ErrorMessage
                    name="birthday"
                    component="small"
                    className="um-error"
                  />
                </label>
                <label className="um-field">
                  <span>Giới tính</span>
                  <Field as="select" name="gender">
                    <option value="true">Nam</option>
                    <option value="false">Nữ</option>
                  </Field>
                </label>
                <label className="um-field">
                  <span>Vai trò *</span>
                  <Field as="select" name="role">
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </Field>
                  <ErrorMessage
                    name="role"
                    component="small"
                    className="um-error"
                  />
                </label>
              </div>
              <div className="um-modal-actions">
                <button
                  type="button"
                  className="um-btn um-btn-light"
                  onClick={onClose}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="um-btn um-btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? "Đang lưu..."
                    : isEdit
                      ? "Lưu thay đổi"
                      : "Tạo người dùng"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </section>
    </div>
  );
}
