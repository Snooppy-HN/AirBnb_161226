// import React from "react";
import { Link } from "react-router-dom";
import useRedux from "../customhooks/useRedux";
import { getCitySlug } from "../utils/locationUtils";

const Footer = () => {
  const { rootState, dispatch } = useRedux();

  const arrLocation = rootState.viTriReducer?.arrLocation;

  const hoChiMinhId = arrLocation.find(
    (item) => getCitySlug(item.tinhThanh) === "ho-chi-minh",
  )?.id;

  return (
    <footer className="bg-light border-top small mt-5 pt-5">
      <div className="container-xxl">
        <div className="row">
          <div className="col-6 col-lg-3">
            <h6 className="fw-bold text-uppercase mb-3">Giới thiệu</h6>
            <ul className="list-unstyled p-0">
              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Phương thức hoạt động của Airbnb
                </a>
              </li>

              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Trang tin tức
                </a>
              </li>

              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Nhà đầu tư
                </a>
              </li>

              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Airbnb Plus
                </a>
              </li>

              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Airbnb Luxe
                </a>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="fw-bold text-uppercase mb-3">Cộng đồng</h6>
            <ul className="list-unstyled p-0">
              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Sự đa dạng và Cảm giác thân thuộc
                </a>
              </li>

              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Tiện nghi phù hợp cho người khuyết tật
                </a>
              </li>

              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Đối tác liên kết Airbnb
                </a>
              </li>

              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Airbnb.org
                </a>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="fw-bold text-uppercase mb-3">Đón tiếp khách</h6>
            <ul className="list-unstyled p-0">
              <li className="mb-3">
                <Link
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                  to="/rooms/ho-chi-minh"
                  state={{ maViTri: hoChiMinhId }}
                >
                  Cho thuê nhà
                </Link>
              </li>

              <li className="mb-3">
                <Link
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                  to="/rooms/ho-chi-minh"
                  state={{ maViTri: hoChiMinhId }}
                >
                  Tổ chức trải nghiệm trực tuyến
                </Link>
              </li>

              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Trung tâm tài nguyên
                </a>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="fw-bold text-uppercase mb-3">Hỗ trợ</h6>
            <ul className="list-unstyled p-0">
              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Trung tâm trợ giúp
                </a>
              </li>

              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Các tùy chọn hủy
                </a>
              </li>

              <li className="mb-3">
                <a
                  href="#"
                  className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
                >
                  Tin cậy và an toàn
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-top py-4 d-flex flex-wrap justify-content-between gap-3">
          <div className="text-dark">
            © 2026 Airbnb, Inc. All rights reserved {" · "}
            <a
              href="#"
              className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
            >
              Quyền riêng tư
            </a>
            {" · "}
            <a
              href="#"
              className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
            >
              Điều khoản
            </a>
            {" · "}
            <a
              href="#"
              className="link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover"
            >
              Sơ đồ trang web
            </a>
          </div>

          <div className="d-flex align-items-center gap-4">
            <a href="#" className="text-dark text-decoration-none fw-normal">
              <span
                style={{ filter: "grayscale(1) brightness(0.2)", fontSize: 17 }}
              >
                🌐
              </span>{" "}
              <span className="text-decoration-underline link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover">
                Tiếng Việt (VN)
              </span>
            </a>

            <a href="#" className="text-dark text-decoration-none fw-normal">
              <span>$</span>{" "}
              <span className="text-decoration-underline link-dark link-underline link-underline-opacity-0 link-underline-opacity-100-hover">
                USD
              </span>
            </a>

            <a
              href="#"
              className="link-dark text-decoration-none"
              style={{ fontSize: 18 }}
            >
              <i className="fa-brands fa-facebook"></i>
            </a>

            <a
              href="#"
              className="link-dark text-decoration-none"
              style={{ fontSize: 18 }}
            >
              <i className="fa-brands fa-twitter"></i>
            </a>

            <a
              href="#"
              className="link-dark text-decoration-none"
              style={{ fontSize: 18 }}
            >
              <i className="fa-brands fa-instagram"></i>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
