import { useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import useRedux from "../customhooks/useRedux";
import {
  getViTriMiddlew,
  getViTriGanDayMiddlew,
} from "../redux/reducer/viTriReducer";

const arrHours = [
  "15 phút lái xe",
  "3 giờ lái xe",
  "6.5 giờ lái xe",
  "15 phút lái xe",
  "7.5 giờ lái xe",
  "45 phút lái xe",
  "30 phút lái xe",
  "5 giờ lái xe",
];

const normalizeText = (value = "") => {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
};

const getCitySlug = (cityName = "") => {
  return String(cityName)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/^(thanh pho|tinh|tp\.?)-?/, "")
    .trim()
    .replace(/\s+/g, "-");
};

const formatLocation = (location) => {
  return [location.tenViTri, location.tinhThanh, location.quocGia]
    .filter(Boolean)
    .join(", ");
};

const IndexPage = () => {
  const { rootState, dispatch } = useRedux();
  const navigate = useNavigate();

  const arrLocation = rootState.viTriReducer.arrLocation;
  const arrRecentLocation = rootState.viTriReducer.arrRecentLocation;

  const [keyword, setKeyword] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);

  const getAllLocationAPI = async () => {
    dispatch(getViTriMiddlew());
    dispatch(getViTriGanDayMiddlew());
  };

  useEffect(() => {
    getAllLocationAPI();
  }, []);

  const filteredLocations = useMemo(() => {
    if (!keyword.trim()) {
      return arrLocation.slice(0, 8);
    }

    const searchKeyword = normalizeText(keyword);

    return arrLocation
      .filter((location) => {
        const locationName = normalizeText(
          [location.tenViTri, location.tinhThanh, location.quocGia].join(" "),
        );

        return locationName.includes(searchKeyword);
      })
      .slice(0, 8);
  }, [keyword, arrLocation]);

  const handleSearchChange = (event) => {
    const value = event.target.value;

    setKeyword(value);
    setSelectedLocation(null);
    setIsOpen(value.trim().length > 0);
  };

  const handleSelectLocation = (location) => {
    setSelectedLocation(location);
    setKeyword(formatLocation(location));
    setIsOpen(false);
  };

  const handleLocationKeyDown = (event) => {
    if (event.key === "Escape") {
      setIsOpen(false);
    }

    if (event.key === "Enter" && isOpen && filteredLocations.length > 0) {
      event.preventDefault();
      handleSelectLocation(filteredLocations[0]);
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();

    if (!selectedLocation) {
      setIsOpen(keyword.trim().length > 0);
      return;
    }

    const formData = new FormData(event.currentTarget);
    const ngayNhan = formData.get("nhan");
    const ngayTra = formData.get("tra");
    const soKhach = formData.get("guests") || 1;

    const cityName = getCitySlug(selectedLocation.tinhThanh);

    navigate(`/rooms/${cityName}`, {
      state: {
        maViTri: selectedLocation.id,
        ngayNhan,
        ngayTra,
        soKhach,
      },
    });
  };

  return (
    <>
      <section className="bg-black text-white pb-5">
        <div className="pt-5 mt-4" />

        <div className="container-fluid position-relative pb-4">
          <div className="position-absolute top-0 start-50 translate-middle-x w-100 z-2 mt-3 px-3">
            <div className="row justify-content-center">
              <div className="col-12 col-md-10 col-lg-9 col-xl-8">
                <div className="bg-white rounded-pill search-pill mx-auto shadow">
                  <form
                    onSubmit={handleSearchSubmit}
                    className="row g-0 align-items-center"
                    style={{ fontSize: 12 }}
                  >
                    <div className="col-12 col-md-4 ps-4 py-0 border-end location-search-col">
                      <div className="location-search">
                        <label htmlFor="loc" className="location-label">
                          Địa điểm
                        </label>

                        <div className="location-input-wrap">
                          <input
                            type="search"
                            id="loc"
                            name="ten"
                            className="location-search-input"
                            placeholder="Bạn muốn đi đâu?"
                            autoComplete="off"
                            value={keyword}
                            onChange={handleSearchChange}
                            onFocus={() => setIsOpen(true)}
                            onBlur={() => setIsOpen(false)}
                            onKeyDown={handleLocationKeyDown}
                          />
                        </div>

                        {isOpen && (
                          <div className="location-dropdown" id="location-list">
                            {filteredLocations.length > 0 ? (
                              filteredLocations.map((location) => (
                                <button
                                  type="button"
                                  key={location.id}
                                  className="location-option w-100 border-0 text-start"
                                  onMouseDown={(event) => {
                                    event.preventDefault();
                                  }}
                                  onClick={() => {
                                    handleSelectLocation(location);
                                  }}
                                >
                                  <span className="location-option-icon">
                                    <i className="fa-solid fa-location-dot" />
                                  </span>

                                  <span className="location-option-text">
                                    {formatLocation(location)}
                                  </span>
                                </button>
                              ))
                            ) : (
                              <div className="p-3 text-secondary small">
                                Không tìm thấy địa điểm phù hợp.
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="col-6 col-md-5 px-3 py-1 border-end d-flex">
                      <div className="col-6 pe-3 border-end">
                        <label
                          htmlFor="in"
                          className="form-label fw-bold text-dark mb-0"
                        >
                          Nhận phòng
                        </label>

                        <input
                          type="date"
                          id="in"
                          name="nhan"
                          className="form-control form-control-sm border-0 p-0 shadow-none bg-transparent text-secondary"
                        />
                      </div>

                      <div className="col-6 ps-3">
                        <label
                          htmlFor="out"
                          className="form-label fw-bold text-dark mb-0"
                        >
                          Trả phòng
                        </label>

                        <input
                          type="date"
                          id="out"
                          name="tra"
                          className="form-control form-control-sm border-0 p-0 shadow-none bg-transparent text-secondary"
                        />
                      </div>
                    </div>

                    <div className="col-9 col-md-2 px-3 py-1">
                      <label
                        htmlFor="guests"
                        className="form-label fw-bold text-dark mb-0"
                      >
                        Khách
                      </label>

                      <input
                        id="guests"
                        name="guests"
                        className="form-control form-control-sm border-0 p-0 shadow-none bg-transparent text-secondary"
                        type="number"
                        min={1}
                        placeholder="Thêm khách"
                      />
                    </div>

                    <div className="col-3 col-md-1 d-flex justify-content-center align-items-center">
                      <button
                        type="submit"
                        className="btn hero-search rounded-circle p-3 lh-1 d-flex align-items-center justify-content-center"
                        aria-label="Tìm kiếm"
                      >
                        <i className="fa-solid fa-magnifying-glass" />
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>

          <div className="ratio ratio-21x9">
            <img
              className="w-100 px-4 pt-5 h-100 object-fit-cover"
              src="/home-hero.png"
              alt="Nhà gỗ giữa rừng"
            />
          </div>
        </div>

        <h2 className="text-center fw-light mt-4 mb-0">
          Nhờ có Host, mọi điều đều có thể
        </h2>
      </section>

      <main className="container-xxl pt-5">
        <h3 className="fw-bold mb-4">Khám phá những điểm đến gần đây</h3>

        <div className="row g-4 mb-5" id="viTri">
          {arrRecentLocation.map((location, index) => {
            const drivingHours = arrHours[index % arrHours.length];

            const cityName = getCitySlug(location.tinhThanh);

            return (
              <div className="col-6 col-lg-3" key={location?.id}>
                <NavLink
                  to={`/rooms/${cityName}`}
                  state={{
                    maViTri: location.id,
                  }}
                  className="destination-card d-flex align-items-center gap-3 p-3 h-100 text-decoration-none link-dark"
                >
                  <div className="destination-card-img">
                    <img
                      src={location.hinhAnh}
                      alt={location.tenViTri}
                      className="w-100 h-100 object-fit-cover"
                    />
                  </div>

                  <div className="lh-sm">
                    <span className="d-block fw-semibold small">
                      {location.tinhThanh}
                    </span>
                    <span className="small text-secondary">{drivingHours}</span>
                  </div>
                </NavLink>
              </div>
            );
          })}
        </div>

        <h3 className="fw-bold mb-4 mt-5">Ở bất cứ đâu</h3>

        <div className="row g-4">
          <div className="col-6 col-lg-3">
            <NavLink
              to="/rooms/ho-chi-minh"
              state={{
                maViTri: arrLocation.find(
                  (item) => item.tinhThanh === "Thành phố Hồ Chí Minh",
                )?.id,
              }}
              className="category-card card h-100 border-0 overflow-hidden text-decoration-none link-dark"
            >
              <div className="category-card-img ratio ratio-1x1">
                <img
                  src="/category-1.jpg"
                  alt="Toàn bộ nhà"
                  className="w-100 h-100 object-fit-cover"
                />
              </div>

              <div className="card-body d-flex justify-content-between align-items-center">
                <span className="fw-semibold">Toàn bộ nhà</span>
                <i className="fa-solid fa-arrow-right category-card-arrow" />
              </div>
            </NavLink>
          </div>

          <div className="col-6 col-lg-3">
            <NavLink
              to="/rooms/nha-trang"
              state={{
                maViTri: arrLocation.find(
                  (item) => item.tinhThanh === "Nha Trang",
                )?.id,
              }}
              className="category-card card h-100 border-0 overflow-hidden text-decoration-none link-dark"
            >
              <div className="category-card-img ratio ratio-1x1">
                <img
                  src="/category-2.jpg"
                  alt="Chỗ ở độc đáo"
                  className="w-100 h-100 object-fit-cover"
                />
              </div>

              <div className="card-body d-flex justify-content-between align-items-center">
                <span className="fw-semibold">Chỗ ở độc đáo</span>
                <i className="fa-solid fa-arrow-right category-card-arrow" />
              </div>
            </NavLink>
          </div>

          <div className="col-6 col-lg-3">
            <NavLink
              to="/rooms/da-lat"
              state={{
                maViTri: arrLocation.find((item) => item.tinhThanh === "Đà Lạt")
                  ?.id,
              }}
              className="category-card card h-100 border-0 overflow-hidden text-decoration-none link-dark"
            >
              <div className="category-card-img ratio ratio-1x1">
                <img
                  src="/category-3.jpg"
                  alt="Trang trại và thiên nhiên"
                  className="w-100 h-100 object-fit-cover"
                />
              </div>

              <div className="card-body d-flex justify-content-between align-items-center">
                <span className="fw-semibold">Trang trại và thiên nhiên</span>
                <i className="fa-solid fa-arrow-right category-card-arrow" />
              </div>
            </NavLink>
          </div>

          <div className="col-6 col-lg-3">
            <NavLink
              to="/rooms/da-nang"
              state={{
                maViTri: arrLocation.find(
                  (item) => item.tinhThanh === "Đà Nẵng",
                )?.id,
              }}
              className="category-card card h-100 border-0 overflow-hidden text-decoration-none link-dark"
            >
              <div className="category-card-img ratio ratio-1x1">
                <img
                  src="/category-4.jpg"
                  alt="Cho phép mang theo thú cưng"
                  className="w-100 h-100 object-fit-cover"
                />
              </div>

              <div className="card-body d-flex justify-content-between align-items-center">
                <span className="fw-semibold">Cho phép mang theo thú cưng</span>
                <i className="fa-solid fa-arrow-right category-card-arrow" />
              </div>
            </NavLink>
          </div>
        </div>
      </main>
    </>
  );
};

export default IndexPage;
