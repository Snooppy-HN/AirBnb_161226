import { Link, useLocation } from "react-router-dom";
import useRedux from "../customhooks/useRedux";
import { getViTriMiddlew } from "../redux/reducer/viTriReducer";
import { useEffect } from "react";

const formatDate = (value) => {
  if (!value) return "";

  const date = new Date(`${value}T00:00:00`);

  return date.toLocaleDateString("vi-VN", {
    day: "numeric",
    month: "short",
  });
};

const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const LogoIcon = () => (
  <svg
    width="36"
    height="36"
    viewBox="0 0 32 32"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    className="me-1"
  >
    <path d="M16 3c-2 0-3.2 1.3-4.2 3.3L4.6 21.5C3.3 24.3 4.9 28 8.3 28c2.1 0 4.1-1.5 7.7-5.4 3.6 3.9 5.6 5.4 7.7 5.4 3.4 0 5-3.7 3.7-6.5L20.2 6.3C19.2 4.3 18 3 16 3Z" />
    <circle cx="16" cy="18" r="3.4" />
  </svg>
);

const BrandLogo = ({ colorClass = "text-white" }) => {
  return (
    <Link
      to="/"
      className={`brand-logo ${colorClass} text-decoration-none d-flex align-items-center`}
    >
      <LogoIcon />
      <span className="brand-wordmark">airbnb</span>
    </Link>
  );
};

const UserMenu = () => {
  return (
    <div className="dropdown">
      <button
        className="btn btn-light border rounded-pill d-flex align-items-center gap-2 py-1 ps-3 pe-2"
        data-bs-toggle="dropdown"
        aria-expanded="false"
        aria-label="Menu người dùng"
      >
        <span>&#9776;</span>
        <span
          className="rounded-circle bg-secondary text-white d-inline-flex align-items-center justify-content-center"
          style={{ width: 30, height: 30 }}
        >
          <i className="fa-solid fa-user" />
        </span>
      </button>

      <ul
        className="dropdown-menu dropdown-menu-end rounded-4 border-0 shadow py-2"
        style={{ minWidth: 220 }}
      >
        <li>
          <Link className="dropdown-item fw-semibold py-2 px-3" to="/register">
            Đăng ký
          </Link>
        </li>

        <li>
          <Link className="dropdown-item py-2 px-3" to="/login">
            Đăng nhập
          </Link>
        </li>

        <li>
          <hr className="dropdown-divider" />
        </li>

        <li>
          <Link className="dropdown-item py-2 px-3" to="/profile">
            Thông tin cá nhân
          </Link>
        </li>

        <li>
          <Link className="dropdown-item py-2 px-3" to="/rooms">
            Cho thuê nhà
          </Link>
        </li>

        <li>
          <a className="dropdown-item py-2 px-3" href="#">
            Trung tâm trợ giúp
          </a>
        </li>

        <li>
          <Link className="dropdown-item py-2 px-3" to="/login">
            Đăng xuất
          </Link>
        </li>
      </ul>
    </div>
  );
};

const HeaderHome = () => {
  return (
    <header className="bg-black position-absolute top-0 start-0 end-0 z-3">
      <nav
        className="container-xxl d-flex align-items-center justify-content-between"
        style={{ height: 80 }}
      >
        <BrandLogo colorClass="text-white" />

        <ul className="nav d-none d-lg-flex position-absolute start-50 translate-middle-x">
          <li className="nav-item">
            <Link className="nav-link text-white header-home-link" to="/rooms">
              Nơi ở
            </Link>
          </li>

          <li className="nav-item">
            <Link className="nav-link text-white header-home-link" to="/rooms">
              Trải nghiệm
            </Link>
          </li>

          <li className="nav-item">
            <Link className="nav-link text-white header-home-link" to="/rooms">
              Trải nghiệm trực tuyến
            </Link>
          </li>
        </ul>

        <div className="d-flex align-items-center gap-3">
          <Link
            className="header-host-link fw-semibold small text-decoration-none d-none d-md-inline"
            to="/rooms"
          >
            Đón tiếp khách
          </Link>

          <span
            style={{
              filter: "grayscale(1) brightness(0) invert(1)",
              fontSize: 18,
            }}
          >
            🌐
          </span>

          <UserMenu />
        </div>
      </nav>
    </header>
  );
};

const HeaderPages = () => {
  const location = useLocation();
  const { rootState, dispatch } = useRedux();

  const arrLocation = rootState.viTriReducer.arrLocation;

  const ngayNhan = location.state?.ngayNhan || getTodayDate();
  const ngayTra = location.state?.ngayTra || getTodayDate();
  const dateText = `${formatDate(ngayNhan)} – ${formatDate(ngayTra)}`;

  useEffect(() => {
    if (arrLocation.length === 0) {
      dispatch(getViTriMiddlew());
    }
  }, [dispatch, arrLocation.length]);
  return (
    <header className="bg-white sticky-top shadow-sm" style={{ height: 80 }}>
      <nav className="container-xxl h-100 d-flex align-items-center justify-content-between">
        <BrandLogo colorClass="text-danger" />

        <Link
          className="d-none d-md-flex align-items-center gap-3 border rounded-pill shadow-sm py-1 ps-3 pe-1 small fw-medium text-dark text-decoration-none"
          to="/"
        >
          <span>Khu vực bản đồ đã chọn</span>

          <span className="border-start ps-3">{dateText}</span>

          <span className="border-start ps-3 text-secondary">Thêm khách</span>

          <span
            className="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 32, height: 32 }}
          >
            &#9906;
          </span>
        </Link>

        <div className="d-flex align-items-center gap-3">
          <Link
            className="d-none d-md-inline small fw-medium text-dark text-decoration-none"
            to="/profile"
          >
            Trở thành chủ nhà
          </Link>

          <span
            style={{
              filter: "grayscale(1) brightness(0)",
              fontSize: 18,
            }}
          >
            🌐
          </span>

          <UserMenu />
        </div>
      </nav>
    </header>
  );
};

export default function Header() {
  const { pathname } = useLocation();
  return pathname === "/" ? <HeaderHome /> : <HeaderPages />;
}
