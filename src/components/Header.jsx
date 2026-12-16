import { Link, useLocation, useNavigate } from "react-router-dom";
import useRedux from "../customhooks/useRedux";
import { getViTriMiddlew } from "../redux/reducer/viTriReducer";
import { logoutApi } from "../redux/reducer/userReducer";
import { useEffect } from "react";
import { getCitySlug } from "../utils/locationUtils";
import { formatDate, getTodayDate } from "../utils/dateUtils";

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
  const { rootState, dispatch } = useRedux();

  const navigate = useNavigate();

  const userLogin = rootState.userReducer?.userLogin;
  const userProfile = rootState.userReducer?.userProfile;
  const arrLocation = rootState.viTriReducer?.arrLocation;

  const avatar = userProfile?.avatar || userLogin?.avatar;

  const avatarLetter =
    userProfile?.name?.charAt(0)?.toUpperCase() ||
    userLogin?.name?.charAt(0)?.toUpperCase() ||
    "U";

  const hoChiMinhId = arrLocation.find(
    (item) => getCitySlug(item.tinhThanh) === "ho-chi-minh",
  )?.id;

  const handleLogout = () => {
    dispatch(logoutApi());

    navigate("/login", {
      replace: true,
    });
  };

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
          className="rounded-circle bg-secondary text-white d-inline-flex align-items-center justify-content-center overflow-hidden"
          style={{ width: 32, height: 32, flexShrink: 0 }}
        >
          {avatar ? (
            <img
              src={avatar}
              alt="Avatar"
              className="w-100 h-100"
              style={{ objectFit: "cover" }}
            />
          ) : userLogin ? (
            <span className="fw-semibold">{avatarLetter}</span>
          ) : (
            <i className="fa-solid fa-user" />
          )}
        </span>
      </button>

      <ul
        className="dropdown-menu dropdown-menu-end rounded-4 border-0 shadow py-2"
        style={{ minWidth: 220 }}
      >
        {!userLogin ? (
          <>
            <li>
              <Link
                className="dropdown-item fw-semibold py-2 px-3"
                to="/register"
              >
                Đăng ký
              </Link>
            </li>

            <li>
              <Link className="dropdown-item py-2 px-3" to="/login">
                Đăng nhập
              </Link>
            </li>
          </>
        ) : (
          <>
            <li>
              <span className="dropdown-item-text small text-secondary">
                Xin chào, {userLogin.name}
              </span>
            </li>

            <li>
              <hr className="dropdown-divider" />
            </li>

            {userLogin.role === "ADMIN" ? (
              <li>
                <Link className="dropdown-item py-2 px-3" to="/admin">
                  Dashboard Admin
                </Link>
              </li>
            ) : (
              <>
                <li>
                  <Link className="dropdown-item py-2 px-3" to="/profile">
                    Thông tin cá nhân
                  </Link>
                </li>

                <li>
                  <Link
                    className="dropdown-item py-2 px-3"
                    to="/rooms/ho-chi-minh"
                    state={{ maViTri: hoChiMinhId }}
                  >
                    Cho thuê nhà
                  </Link>
                </li>
              </>
            )}

            <li>
              <hr className="dropdown-divider" />
            </li>

            <li>
              <button
                type="button"
                className="dropdown-item py-2 px-3 text-danger"
                onClick={handleLogout}
              >
                <i className="fa-solid fa-right-from-bracket me-2" />
                Đăng xuất
              </button>
            </li>
          </>
        )}

        <li>
          <hr className="dropdown-divider" />
        </li>

        <li>
          <a className="dropdown-item py-2 px-3" href="#">
            Trung tâm trợ giúp
          </a>
        </li>
      </ul>
    </div>
  );
};

const HeaderHome = () => {
  const { rootState, dispatch } = useRedux();

  const arrLocation = rootState.viTriReducer?.arrLocation;

  const hoChiMinhId = arrLocation.find(
    (item) => getCitySlug(item.tinhThanh) === "ho-chi-minh",
  )?.id;

  return (
    <header className="bg-black position-absolute top-0 start-0 end-0 z-3">
      <nav
        className="container-xxl d-flex align-items-center justify-content-between"
        style={{ height: 80 }}
      >
        <BrandLogo colorClass="text-white" />

        <ul className="nav d-none d-lg-flex position-absolute start-50 translate-middle-x">
          <li className="nav-item">
            <Link
              className="nav-link text-white header-home-link"
              to="/rooms/ho-chi-minh"
              state={{ maViTri: hoChiMinhId }}
            >
              Nơi ở
            </Link>
          </li>

          <li className="nav-item">
            <Link
              className="nav-link text-white header-home-link"
              to="/rooms/ho-chi-minh"
              state={{ maViTri: hoChiMinhId }}
            >
              Trải nghiệm
            </Link>
          </li>

          <li className="nav-item">
            <Link
              className="nav-link text-white header-home-link"
              to="/rooms/ho-chi-minh"
              state={{ maViTri: hoChiMinhId }}
            >
              Trải nghiệm trực tuyến
            </Link>
          </li>
        </ul>

        <div className="d-flex align-items-center gap-3">
          <Link
            className="header-host-link fw-semibold small text-decoration-none d-none d-md-inline"
            to="/rooms/ho-chi-minh"
            state={{ maViTri: hoChiMinhId }}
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
            to="/"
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
