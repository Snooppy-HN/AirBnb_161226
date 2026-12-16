import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import useRedux from "../customhooks/useRedux";
import { getViTriMiddlew } from "../redux/reducer/viTriReducer";
import {
  getPhongTheoViTriMiddlew,
  setArrRoomRedux,
  toggleFavoriteRoomMiddlew,
} from "../redux/reducer/phongReducer";
import { getCitySlug } from "../utils/locationUtils";
import { formatDate, getTodayDate } from "../utils/dateUtils";
import { getRoomAmenities, getLocationCenter } from "../utils/roomUtils";

const MapCenterUpdater = ({ center }) => {
  const map = useMap();

  useEffect(() => {
    map.flyTo(center, 13, { duration: 1 });
  }, [center, map]);

  return null;
};

const RoomPage = () => {
  const { cityName } = useParams();
  const location = useLocation();
  const { rootState, dispatch } = useRedux();
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;

  const arrRoom = rootState.phongReducer.arrRoom;
  const arrLocation = rootState.viTriReducer.arrLocation;
  const arrFavoriteRoomId = rootState.phongReducer.arrFavoriteRoomId;

  const maViTri = location.state?.maViTri;
  const selectedLocation = arrLocation.find((item) =>
    maViTri
      ? String(item.id) === String(maViTri)
      : getCitySlug(item.tinhThanh) === cityName,
  );

  const mapCenter = useMemo(
    () => getLocationCenter(selectedLocation),
    [selectedLocation],
  );

  const ngayNhan = location.state?.ngayNhan || getTodayDate();
  const ngayTra = location.state?.ngayTra || getTodayDate();
  const dateText = `${formatDate(ngayNhan)} – ${formatDate(ngayTra)}`;

  const totalPages = Math.ceil(arrRoom.length / pageSize);

  const startPage = Math.min(
    Math.max(currentPage - 2, 1),
    Math.max(totalPages - 2, 1),
  );

  const currentRooms = arrRoom.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  useEffect(() => {
    if (arrLocation.length === 0) {
      dispatch(getViTriMiddlew());
    }
  }, [dispatch, arrLocation.length]);

  useEffect(() => {
    setCurrentPage(1);
    dispatch(setArrRoomRedux([]));
  }, [cityName, dispatch]);

  useEffect(() => {
    if (selectedLocation?.id) {
      dispatch(getPhongTheoViTriMiddlew(selectedLocation.id));
    }
  }, [selectedLocation?.id, dispatch]);

  return (
    <div className="container-fluid px-0">
      <div className="row g-0">
        <main className="col-lg-7 px-4 px-xl-5 pt-4">
          <div className="small text-secondary">
            Hơn {arrRoom.length} chỗ ở
            {selectedLocation && ` tại ${selectedLocation?.tinhThanh}`}
            {dateText && ` · ${dateText}`}
          </div>

          <h1 className="fw-bold fs-2 mb-3" id="tieuDe">
            Chỗ ở tại khu vực bản đồ đã chọn
          </h1>

          <div className="d-flex flex-wrap gap-2 pb-4 border-bottom">
            <button
              type="button"
              className="btn bg-white border rounded-pill px-3 py-2 small filter-pill"
              style={{ fontSize: "0.875rem" }}
            >
              Loại nơi ở
            </button>

            <button
              type="button"
              className="btn bg-white border rounded-pill px-3 py-2 small filter-pill"
              style={{ fontSize: "0.875rem" }}
            >
              Giá
            </button>

            <button
              type="button"
              className="btn bg-white border rounded-pill px-3 py-2 small filter-pill"
              style={{ fontSize: "0.875rem" }}
            >
              Đặt ngay
            </button>

            <button
              type="button"
              className="btn bg-white border rounded-pill px-3 py-2 small filter-pill"
              style={{ fontSize: "0.875rem" }}
            >
              Phòng và phòng ngủ
            </button>

            <button
              type="button"
              className="btn bg-white border rounded-pill px-3 py-2 small filter-pill"
              style={{ fontSize: "0.875rem" }}
            >
              Bộ lọc khác
            </button>
          </div>

          <div id="rooms">
            {currentRooms.map((room) => {
              const isFavorite = arrFavoriteRoomId.includes(room.id);

              return (
                <article
                  className="row g-3 py-4 border-bottom room-list-item"
                  key={room.id}
                >
                  <div className="col-md-5">
                    <Link to={`/room-detail/${room.id}`}>
                      <img
                        className="w-100 rounded-3 object-fit-cover"
                        style={{ aspectRatio: "3/2" }}
                        src={room.hinhAnh}
                        alt={room.tenPhong}
                      />
                    </Link>
                  </div>

                  <div className="col-md-7 d-flex flex-column">
                    <div className="d-flex justify-content-between">
                      <div>
                        <div className="small text-secondary">
                          Toàn bộ căn hộ dịch vụ tại{" "}
                          {selectedLocation?.tinhThanh}
                        </div>

                        <Link
                          to={`/room-detail/${room.id}`}
                          className="room-name text-decoration-none link-dark"
                          style={{ fontSize: "19px" }}
                        >
                          {room.tenPhong}
                        </Link>
                      </div>

                      <button
                        type="button"
                        className={`btn btn-link p-0 border-0 align-self-start link-danger ${isFavorite ? "is-active" : ""}`}
                        aria-label={
                          isFavorite ? "Bỏ khỏi yêu thích" : "Lưu vào yêu thích"
                        }
                        aria-pressed={isFavorite}
                        onClick={() =>
                          dispatch(toggleFavoriteRoomMiddlew(room.id))
                        }
                      >
                        <i
                          className={`${isFavorite ? "fa-solid" : "fa-regular"} fa-heart fs-6`}
                        />
                      </button>
                    </div>

                    <hr className="w-25 my-2" />

                    <div className="small text-secondary">
                      {room.khach || 0} khách · {room.phongNgu || 0} phòng ngủ ·{" "}
                      {room.giuong || 0} giường · {room.phongTam || 0} phòng tắm
                      <br />
                      {getRoomAmenities(room).join(" · ")}
                    </div>

                    <div className="mt-auto text-end">
                      <span className="fw-bold fs-5">
                        ${Number(room.giaTien).toLocaleString("en-US") || 0}
                      </span>{" "}
                      / đêm
                    </div>
                  </div>
                </article>
              );
            })}

            {arrRoom.length === 0 && (
              <div className="text-center text-danger py-5">
                Không tìm thấy chỗ ở trong khu vực bản đồ hiện tại.
              </div>
            )}

            {totalPages > 1 && (
              <nav className="room-pagination" aria-label="Điều hướng trang">
                <ul className="pagination justify-content-center">
                  <li className="page-item">
                    <button
                      type="button"
                      className="page-link"
                      aria-label="Trang trước"
                      onClick={() => setCurrentPage(currentPage - 1)}
                    >
                      ‹
                    </button>
                  </li>

                  {Array.from(
                    { length: Math.min(totalPages, 3) },
                    (_, index) => startPage + index,
                  ).map((page) => {
                    return (
                      <li
                        className={`page-item ${
                          currentPage === page ? "active" : ""
                        }`}
                        key={page}
                      >
                        <button
                          type="button"
                          className="page-link"
                          aria-label={`Trang ${page}`}
                          aria-current={
                            currentPage === page ? "page" : undefined
                          }
                          onClick={() => setCurrentPage(page)}
                        >
                          {page}
                        </button>
                      </li>
                    );
                  })}

                  {currentPage < totalPages && (
                    <li className="page-item">
                      <button
                        type="button"
                        className="page-link"
                        aria-label="Trang tiếp theo"
                        onClick={() => setCurrentPage(currentPage + 1)}
                      >
                        ›
                      </button>
                    </li>
                  )}
                </ul>
              </nav>
            )}
          </div>
        </main>

        <aside className="col-lg-5 d-none d-lg-block">
          <div className="room-map-sticky">
            <MapContainer
              center={mapCenter}
              zoom={13}
              scrollWheelZoom={true}
              zoomControl={false}
              className="room-leaflet-map"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapCenterUpdater center={mapCenter} />
            </MapContainer>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default RoomPage;
