import React, { useState } from "react";

const PasswordField = ({
  id,
  name,
  label,
  placeholder,
  autoComplete,
  value,
  onChange,
  onBlur,
  error,
  showIcon = true,
}) => {
  const [show, setShow] = useState(false);

  return (
    <div className="mb-3">
      {label && (
        <label className="form-label fw-semibold" htmlFor={id}>
          {label}
        </label>
      )}

      <div className="position-relative">
        {showIcon && (
          <i
            className="fa-solid fa-lock register-field-icon"
            aria-hidden="true"
          />
        )}

        <input
          className={`form-control register-control ${
            showIcon ? "register-control-password" : ""
          }`}
          id={id}
          name={name}
          type={show ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
        />

        <button
          type="button"
          className="password-toggle"
          onClick={() => setShow((prev) => !prev)}
          aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        >
          <i
            className={`fa-solid ${show ? "fa-eye-slash" : "fa-eye"}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {error && <p className="small text-danger mb-0">{error}</p>}
    </div>
  );
};

export default PasswordField;
