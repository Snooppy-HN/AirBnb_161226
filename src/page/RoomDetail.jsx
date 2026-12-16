import React, { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import useRedux from "../customhooks/useRedux";
import {
  getChiTietPhongMiddlew,
  toggleFavoriteRoomMiddlew,
} from "../redux/reducer/phongReducer";
import { getViTriMiddlew } from "../redux/reducer/viTriReducer";
import {
  getCmtTheoPhongMiddlew,
  themBinhLuanMiddlew,
} from "../redux/reducer/binhLuanReducer";
import {
  getPhongDaDatMiddlew,
  datPhongMiddlew,
} from "../redux/reducer/datPhongReducer";
import { AMENITIES_LIST } from "../constants/uiConstants";

const RoomDetail = () => {
  const params = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { rootState, dispatch } = useRedux();

  const bookingId = searchParams.get("bookingId");

  const [hienTatCaCmt, setHienTatCaCmt] = useState(false);
  const [cmtMoRong, setCmtMoRong] = useState([]);
  const [ngayNhan, setNgayNhan] = useState("");
  const [ngayTra, setNgayTra] = useState("");
  const [soLuongKhach, setSoLuongKhach] = useState(1);
  const [dangDatPhong, setDangDatPhong] = useState(false);
  const [thongBaoDatPhong, setThongBaoDatPhong] = useState("");
  const [datPhongThanhCong, setDatPhongThanhCong] = useState(false);
  const [noiDungBinhLuan, setNoiDungBinhLuan] = useState("");
  const [saoBinhLuan, setSaoBinhLuan] = useState(0);
  const [thongBaoBinhLuan, setThongBaoBinhLuan] = useState("");

  const roomDetail = rootState.phongReducer.roomDetail;
  const arrLocation = rootState.viTriReducer.arrLocation;
  const arrCmt = rootState.binhLuanReducer.arrCmt;
  const arrBookedRoom = rootState.datPhongReducer.arrBookedRoom;
  const userLogin = rootState.userReducer?.userLogin;
  const accessToken = rootState.userReducer?.accessToken;
  const arrFavoriteRoomId = rootState.phongReducer.arrFavoriteRoomId;

  const roomId = Number(params.id);
  const isFavorite = arrFavoriteRoomId.includes(roomId);

  const bookingFromState = location.state?.booking;

  const selectedBooking =
    bookingFromState &&
    String(bookingFromState.maPhong) === String(roomId) &&
    String(bookingFromState.maNguoiDung) === String(userLogin?.id)
      ? bookingFromState
      : arrBookedRoom.find(
          (booking) =>
            String(booking.maPhong) === String(roomId) &&
            String(booking.maNguoiDung) === String(userLogin?.id) &&
            (bookingId ? String(booking.id) === String(bookingId) : true),
        );

  const homNay = new Date();

  const ngayHienTai = [
    homNay.getFullYear(),
    String(homNay.getMonth() + 1).padStart(2, "0"),
    String(homNay.getDate()).padStart(2, "0"),
  ].join("-");

  const arrCmtCoSao = arrCmt.filter(
    (cmt) => Number(cmt.saoBinhLuan) >= 1 && Number(cmt.saoBinhLuan) <= 5,
  );

  const tongSao = arrCmtCoSao.reduce(
    (tong, cmt) => tong + Number(cmt.saoBinhLuan),
    0,
  );

  const diemTrungBinh =
    arrCmtCoSao.length > 0
      ? (tongSao / arrCmtCoSao.length).toLocaleString("vi-VN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : "Chưa có đánh giá";

  const selectedLocation = arrLocation.find(
    (location) => String(location.id) === String(roomDetail.maViTri),
  );

  const availableAmenities = AMENITIES_LIST.filter(
    (item) => roomDetail?.[item.field] === true,
  );

  const ngayChonHopLe = Boolean(ngayNhan && ngayTra && ngayNhan < ngayTra);

  const phongBiDat =
    ngayChonHopLe &&
    arrBookedRoom.some((booking) => {
      const cungPhong = String(booking.maPhong) === String(roomId);

      const laBookingHienTai =
        selectedBooking &&
        (String(booking.id) === String(selectedBooking.id) ||
          (String(booking.maNguoiDung) ===
            String(selectedBooking.maNguoiDung) &&
            String(booking.maPhong) === String(selectedBooking.maPhong) &&
            String(booking.ngayDen).slice(0, 10) ===
              String(selectedBooking.ngayDen).slice(0, 10) &&
            String(booking.ngayDi).slice(0, 10) ===
              String(selectedBooking.ngayDi).slice(0, 10)));

      if (laBookingHienTai) return false;

      const ngayDenDaDat = String(booking.ngayDen).slice(0, 10);
      const ngayDiDaDat = String(booking.ngayDi).slice(0, 10);

      return (
        cungPhong &&
        ngayDenDaDat &&
        ngayDiDaDat &&
        ngayNhan < ngayDiDaDat &&
        ngayTra > ngayDenDaDat
      );
    });

  const soDem = ngayChonHopLe
    ? Math.round(
        (Date.parse(`${ngayTra}T00:00:00`) -
          Date.parse(`${ngayNhan}T00:00:00`)) /
          (1000 * 60 * 60 * 24),
      )
    : 0;

  const giaTien = Number(roomDetail.giaTien) || 0;
  const tongTien = giaTien * soDem;

  const soKhachHopLe =
    Number(soLuongKhach) >= 1 &&
    Number(soLuongKhach) <= Number(roomDetail.khach);

  useEffect(() => {
    dispatch(getChiTietPhongMiddlew(params.id));
    dispatch(getViTriMiddlew());
    dispatch(getCmtTheoPhongMiddlew(params.id));
    dispatch(getPhongDaDatMiddlew());
  }, [params.id, dispatch]);

  useEffect(() => {
    if (selectedBooking) {
      setNgayNhan(String(selectedBooking.ngayDen || "").slice(0, 10));
      setNgayTra(String(selectedBooking.ngayDi || "").slice(0, 10));
      setSoLuongKhach(Number(selectedBooking.soLuongKhach) || 1);
    }
  }, [
    selectedBooking?.id,
    selectedBooking?.ngayDen,
    selectedBooking?.ngayDi,
    selectedBooking?.soLuongKhach,
  ]);

  const handleDatPhong = async () => {
    setThongBaoDatPhong("");
    setDatPhongThanhCong(false);

    if (!userLogin?.id) {
      setThongBaoDatPhong("Vui lòng đăng nhập để đặt phòng!");
      return;
    }

    if (!ngayChonHopLe) {
      setThongBaoDatPhong(
        "Vui lòng chọn ngày nhận phòng và ngày trả phòng hợp lệ!",
      );
      return;
    }

    if (!soKhachHopLe) {
      setThongBaoDatPhong(`Số khách phải từ 1 đến ${roomDetail.khach} người!`);
      return;
    }

    if (phongBiDat) {
      setThongBaoDatPhong("Phòng đã có người đặt trong khoảng ngày này!");
      return;
    }

    const bookingData = {
      id: 0,
      maPhong: Number(params.id),
      ngayDen: `${ngayNhan}T00:00:00`,
      ngayDi: `${ngayTra}T00:00:00`,
      soLuongKhach: Number(soLuongKhach),
      maNguoiDung: Number(userLogin.id),
    };

    try {
      setDangDatPhong(true);

      await dispatch(datPhongMiddlew(bookingData));

      setDatPhongThanhCong(true);
      setThongBaoDatPhong("Đặt phòng thành công!");

      dispatch(getPhongDaDatMiddlew());
    } catch (error) {
      setDatPhongThanhCong(false);
      setThongBaoDatPhong(
        error.message || "Đặt phòng thất bại, vui lòng thử lại!",
      );
    } finally {
      setDangDatPhong(false);
    }
  };

  const handleGuiBinhLuan = async () => {
    setThongBaoBinhLuan("");

    if (!userLogin?.id) {
      setThongBaoBinhLuan("Vui lòng đăng nhập để bình luận!");
      return;
    }

    if (!accessToken) {
      setThongBaoBinhLuan(
        "Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại!",
      );
      return;
    }

    if (!noiDungBinhLuan.trim()) {
      setThongBaoBinhLuan("Vui lòng nhập nội dung bình luận!");
      return;
    }

    if (saoBinhLuan < 1 || saoBinhLuan > 5) {
      setThongBaoBinhLuan("Vui lòng chọn số sao đánh giá từ 1 đến 5!");
      return;
    }

    const binhLuanData = {
      id: 0,
      maPhong: Number(params.id),
      maNguoiBinhLuan: Number(userLogin.id),
      ngayBinhLuan: new Date().toISOString(),
      noiDung: noiDungBinhLuan.trim(),
      saoBinhLuan: Number(saoBinhLuan),
    };

    try {
      await dispatch(themBinhLuanMiddlew(binhLuanData, accessToken));

      await dispatch(getCmtTheoPhongMiddlew(params.id));

      setNoiDungBinhLuan("");
      setSaoBinhLuan(0);

      setThongBaoBinhLuan("Gửi bình luận và đánh giá thành công!");
    } catch (error) {
      setThongBaoBinhLuan(error.message || "Gửi bình luận thất bại!");
    }
  };

  return (
    <main
      className="container-xl pt-4"
      style={{
        maxWidth: 1120,
        fontFamily:
          '"Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif',
        color: "#222",
      }}
    >
      <h1 className="fs-2 fw-semibold" id="tenPhong">
        {roomDetail.tenPhong}
      </h1>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 small mb-3">
        <div>
          <span className="text-danger">★</span>{" "}
          <strong>{diemTrungBinh} / 5</strong> (
          <a href="#binhLuan" className="link-dark">
            {arrCmt.length} đánh giá
          </a>
          ) · <i className="fa-solid fa-award me-1" /> Chủ nhà siêu cấp ·{" "}
          <a href="#diaChi" className="link-dark">
            {selectedLocation
              ? `${selectedLocation.tenViTri}, ${selectedLocation.tinhThanh}, ${selectedLocation.quocGia}`
              : "Đang tải địa điểm..."}
          </a>
        </div>

        <div className="d-flex align-items-center gap-3">
          <Link to="/rooms" className="tick-room link-dark">
            <i className="fa-solid fa-share-from-square me-1" />
            Chia sẻ
          </Link>

          <button
            type="button"
            className={`btn btn-sm p-0 border-0 bg-transparent text-dark fs-6 tick-room ${isFavorite ? "is-active" : ""}`}
            aria-label={isFavorite ? "Bỏ khỏi yêu thích" : "Lưu vào yêu thích"}
            aria-pressed={isFavorite}
            onClick={() => dispatch(toggleFavoriteRoomMiddlew(roomId))}
          >
            <span
              className={`fs-5 align-middle ${isFavorite ? "text-danger" : ""}`}
            >
              {isFavorite ? "♥" : "♡"}
            </span>{" "}
            Lưu
          </button>
        </div>
      </div>

      <section className="position-relative" aria-label="Hình ảnh chỗ ở">
        <div
          className="overflow-hidden rounded-4 bg-light"
          style={{ height: "clamp(260px, 45vw, 460px)" }}
        >
          <img
            className="w-100 h-100 object-fit-cover"
            src={roomDetail.hinhAnh}
            alt={roomDetail.tenPhong || "Phòng khách căn hộ"}
          />
        </div>

        <button
          type="button"
          className="btn btn-light border border-dark btn-sm position-absolute bottom-0 end-0 m-3 fw-semibold"
          data-bs-toggle="modal"
          data-bs-target="#allPhotos"
        >
          Hiển thị tất cả ảnh
        </button>
      </section>

      <div className="row mt-4 g-5">
        <div className="col-lg-7">
          <div className="d-flex justify-content-between align-items-center gap-3 pb-3 border-bottom">
            <div>
              <h2 className="fs-4 fw-semibold mb-1">
                Toàn bộ căn hộ condo. Chủ nhà Phong
              </h2>
              <div className="small text-secondary">
                {roomDetail.khach || 0} khách · {roomDetail.phongNgu || 0} phòng
                ngủ · {roomDetail.giuong || 0} giường ·{" "}
                {roomDetail.phongTam || 0} phòng tắm
              </div>
            </div>

            <img
              className="rounded-circle object-fit-cover flex-shrink-0"
              src="https://picsum.photos/seed/host-phong/100/100"
              width="48"
              height="48"
              alt="Chủ nhà Phong"
            />
          </div>

          <ul className="list-unstyled py-3 border-bottom small mb-0">
            <ul className="list-unstyled">
              <li className="d-flex gap-3 mb-3">
                <i className="fa-solid fa-house fs-6 text-center flex-shrink-0 pt-1"></i>
                <div>
                  <strong>Toàn bộ nhà</strong>
                  <div className="text-secondary">
                    Bạn sẽ có chung cư cao cấp cho riêng mình.
                  </div>
                </div>
              </li>

              <li className="d-flex gap-3 mb-3">
                <i className="fa-solid fa-broom fs-6 text-center flex-shrink-0 pt-1"></i>
                <div>
                  <strong>Vệ sinh tăng cường</strong>
                  <div className="text-secondary">
                    Chủ nhà này đã cam kết thực hiện quy trình vệ sinh tăng
                    cường 5 bước của Airbnb.{" "}
                    <a className="link-dark" href="#veSinh">
                      Hiển thị thêm
                    </a>
                  </div>
                </div>
              </li>

              <li className="d-flex gap-3 mb-3">
                <i className="fa-solid fa-award fs-5 text-center flex-shrink-0 pt-1"></i>
                <div>
                  <strong>Phong là Chủ nhà siêu cấp</strong>
                  <div className="text-secondary">
                    Chủ nhà siêu cấp là những chủ nhà có kinh nghiệm, được đánh
                    giá cao và là những người cam kết mang lại quãng thời gian ở
                    tuyệt vời cho khách.
                  </div>
                </div>
              </li>
            </ul>

            <li className="d-flex gap-3 mb-3">
              <i className="fa-solid fa-calendar-days fs-6 text-center flex-shrink-0 pt-1"></i>
              <div>
                <strong>Miễn phí hủy trong 48 giờ</strong>
              </div>
            </li>
          </ul>

          <button
            type="button"
            className="btn btn-outline-ink w-100 text-start my-4 py-3 d-flex justify-content-between align-items-center"
          >
            Dịch sang Tiếng Anh <span>文</span>
          </button>

          <p id="moTa" className="small">
            {roomDetail.moTa}
          </p>

          <hr className="my-4" />

          <h2 className="fs-4 fw-semibold mb-4">Tiện nghi</h2>

          <div className="row">
            {availableAmenities.length > 0 ? (
              availableAmenities.map((item) => (
                <div
                  key={item.field}
                  className="col-6 d-flex align-items-center gap-3 mb-3 small"
                >
                  <i
                    className={`${item.icon} fs-6 text-center flex-shrink-0`}
                    style={{ width: 24 }}
                  />
                  <span>{item.label}</span>
                </div>
              ))
            ) : (
              <p className="small text-secondary">
                Chưa có thông tin tiện nghi cho phòng này.
              </p>
            )}
          </div>

          <button type="button" className="btn btn-outline-ink px-4">
            Hiển thị tất cả 12 tiện nghi
          </button>
        </div>

        <div className="col-lg-5">
          <div className="position-sticky" style={{ top: 100 }}>
            <div className="border rounded-4 shadow p-4">
              <div className="d-flex justify-content-between align-items-baseline gap-2 mb-3">
                <div>
                  <span className="fs-4 fw-semibold">
                    ${giaTien.toLocaleString("en-US")}
                  </span>{" "}
                  <span className="text-secondary">/ đêm</span>
                </div>
                <div className="small text-nowrap">
                  <span className="text-danger">★</span> {diemTrungBinh} (
                  {arrCmt.length} đánh giá)
                </div>
              </div>

              <div className="border rounded-3 mb-3">
                <div className="row g-0">
                  <div className="col-6 p-2 border-end">
                    <label
                      className="d-block fw-bold"
                      style={{ fontSize: ".65rem" }}
                      htmlFor="nhan"
                    >
                      NHẬN PHÒNG
                    </label>

                    <input
                      id="nhan"
                      type="date"
                      min={ngayHienTai}
                      value={ngayNhan}
                      onChange={(event) => {
                        setNgayNhan(event.target.value);
                        setThongBaoDatPhong("");
                        setDatPhongThanhCong(false);

                        if (ngayTra && event.target.value >= ngayTra) {
                          setNgayTra("");
                        }
                      }}
                      className="form-control form-control-sm border-0 p-0 shadow-none w-100"
                    />
                  </div>

                  <div className="col-6 p-2">
                    <label
                      className="d-block fw-bold"
                      style={{ fontSize: ".65rem" }}
                      htmlFor="tra"
                    >
                      TRẢ PHÒNG
                    </label>

                    <input
                      id="tra"
                      type="date"
                      value={ngayTra}
                      min={ngayNhan || ngayHienTai}
                      onChange={(event) => {
                        setNgayTra(event.target.value);
                        setThongBaoDatPhong("");
                        setDatPhongThanhCong(false);
                      }}
                      className="form-control form-control-sm border-0 p-0 shadow-none w-100"
                    />
                  </div>
                </div>

                <div className="border-top p-2">
                  <label
                    className="d-block fw-bold"
                    style={{ fontSize: ".65rem" }}
                    htmlFor="khach"
                  >
                    KHÁCH
                  </label>

                  <input
                    id="guests"
                    name="guests"
                    className="form-control form-control-sm border-0 p-0 shadow-none bg-transparent text-secondary"
                    type="number"
                    min={1}
                    placeholder="Thêm khách"
                    max={roomDetail.khach || 1}
                    value={soLuongKhach}
                    onChange={(event) => {
                      setSoLuongKhach(event.target.value);
                      setThongBaoDatPhong("");
                      setDatPhongThanhCong(false);
                    }}
                  />
                </div>
              </div>

              {selectedBooking ? (
                <div className="alert alert-info py-2 small">
                  <i className="fa-solid fa-circle-check me-2" />
                  Đây là thông tin đặt phòng bạn đã thực hiện.
                </div>
              ) : !ngayNhan || !ngayTra ? (
                <div className="alert alert-warning py-2 small">
                  Vui lòng chọn ngày nhận phòng và ngày trả phòng.
                </div>
              ) : ngayNhan >= ngayTra ? (
                <div className="alert alert-warning py-2 small">
                  Ngày trả phòng phải sau ngày nhận phòng.
                </div>
              ) : phongBiDat ? (
                <div className="alert alert-warning py-2 small">
                  Phòng đã có người đặt trong khoảng ngày này. Vui lòng chọn
                  ngày khác.
                </div>
              ) : (
                <div className="alert alert-success py-2 small">
                  Phòng còn trống trong khoảng ngày bạn đã chọn.
                </div>
              )}

              {thongBaoDatPhong && (
                <div
                  className={`alert py-2 small ${
                    datPhongThanhCong ? "alert-success" : "alert-danger"
                  }`}
                  role="alert"
                >
                  {thongBaoDatPhong}
                </div>
              )}

              <button
                type="button"
                className="btn btn-ab w-100"
                disabled={
                  Boolean(selectedBooking) ||
                  dangDatPhong ||
                  !ngayChonHopLe ||
                  phongBiDat ||
                  !soKhachHopLe
                }
                onClick={handleDatPhong}
              >
                {selectedBooking
                  ? "Bạn đã đặt phòng này"
                  : dangDatPhong
                    ? "Đang đặt phòng..."
                    : "Đặt phòng"}
              </button>

              <div className="text-center small my-3">
                Bạn vẫn chưa bị trừ tiền
              </div>

              <div className="d-flex justify-content-between small mb-2">
                <span className="text-decoration-underline">
                  ${giaTien.toLocaleString("en-US")} x {soDem} đêm
                </span>
                <span>${tongTien.toLocaleString("en-US")}</span>
              </div>

              <div className="d-flex justify-content-between small pb-3 border-bottom">
                <span className="text-decoration-underline">Phí dịch vụ</span>
                <span>$0</span>
              </div>

              <div className="d-flex justify-content-between fw-semibold pt-3">
                <span>Tổng</span>
                <span>${tongTien.toLocaleString("en-US")}</span>
              </div>
            </div>

            <div className="text-center mt-3 small">
              <a href="#baoCao" className="link-dark">
                ⚑ Báo cáo nhà/phòng cho thuê này
              </a>
            </div>
          </div>
        </div>
      </div>

      <hr className="my-5" />

      <section id="host">
        <div className="d-flex gap-3 align-items-center mb-4">
          <img
            className="rounded-circle object-fit-cover"
            width="64"
            height="64"
            src="https://picsum.photos/seed/host-alex/100/100"
            alt="Chủ nhà Alex"
          />

          <div>
            <h2 className="fs-5 fw-semibold mb-0">Chủ nhà Alex</h2>

            <div className="small text-secondary">
              Đã tham gia vào tháng 4 năm 2016
            </div>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-md-7 small">
            <div className="mb-1">
              ★ 674 đánh giá · ✅ Đã xác minh danh tính · 🎖 Chủ nhà siêu cấp
            </div>

            <p className="mt-3">
              Tôi đang điều hành một chuỗi căn hộ dịch vụ và thực sự yêu thích
              ngành dịch vụ hiếu khách. Tôi cũng rất thích đi du lịch, khám phá
              những vùng đất mới, tìm hiểu các nền văn hóa và ẩm thực khác nhau,
              cũng như kết giao thêm những người bạn mới.
            </p>

            <strong>Đồng chủ nhà</strong>

            <div className="mb-3">Tháng 1 năm 2026</div>

            <strong>Trong thời gian ở</strong>

            <div>
              Chúng tôi luôn sẵn sàng hỗ trợ bất cứ khi nào được yêu cầu
            </div>
          </div>

          <div className="col-md-5 small">
            <div>Ngôn ngữ: English</div>
            <div>Tỉ lệ phản hồi: 100%</div>
            <div className="mb-3">Thời gian phản hồi: trong vòng một giờ</div>
            <button type="button" className="btn btn-outline-ink px-4 py-2">
              Liên hệ với chủ nhà
            </button>
            <p className="text-secondary mt-3" style={{ fontSize: ".75rem" }}>
              Để bảo vệ khoản thanh toán của bạn, tuyệt đối không chuyển tiền
              hoặc liên lạc bên ngoài trang web hoặc ứng dụng Airbnb.
            </p>
          </div>
        </div>
      </section>

      <hr className="my-5" />

      <section id="binhLuan">
        <div className="d-flex align-items-center gap-2 mb-4">
          <h2 className="fs-4 fw-semibold mb-0">
            <span className="text-warning">★</span>
            {diemTrungBinh} / 5
          </h2>

          <span className="text-secondary">· {arrCmt.length} đánh giá</span>
        </div>

        <div className="row g-4">
          {(hienTatCaCmt ? arrCmt : arrCmt.slice(0, 4)).map((cmt) => {
            const soSao = Math.min(
              5,
              Math.max(0, Number(cmt.saoBinhLuan) || 0),
            );

            const noiDung = cmt.noiDung || "";
            const quaDai = noiDung.length > 180;
            const dangMoRong = cmtMoRong.includes(cmt.id);

            return (
              <div className="col-md-6" key={cmt.id}>
                <div className="d-flex gap-3 align-items-center mb-2">
                  {cmt.avatar ? (
                    <img
                      className="rounded-circle object-fit-cover"
                      width="48"
                      height="48"
                      src={cmt.avatar}
                      alt={cmt.tenNguoiBinhLuan || "Người dùng"}
                    />
                  ) : (
                    <div
                      className="rounded-circle bg-light d-flex align-items-center justify-content-center fw-semibold"
                      style={{ width: 48, height: 48 }}
                    >
                      {(cmt.tenNguoiBinhLuan || "U").charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div>
                    <div className="fw-semibold">
                      {cmt.tenNguoiBinhLuan || "Người dùng"}
                    </div>

                    <div className="small text-secondary">
                      {cmt.ngayBinhLuan
                        ? new Date(cmt.ngayBinhLuan).toLocaleDateString("vi-VN")
                        : "Chưa có ngày bình luận"}
                    </div>
                  </div>
                </div>

                <div className="mb-2">
                  {Array.from({ length: 5 }, (_, index) => (
                    <span
                      key={index}
                      className={
                        index < soSao ? "text-warning" : "text-secondary"
                      }
                    >
                      ★
                    </span>
                  ))}

                  <span className="small text-secondary ms-2">{soSao}/5</span>
                </div>

                <p className="small mb-1" style={{ whiteSpace: "pre-line" }}>
                  {quaDai && !dangMoRong
                    ? noiDung.slice(0, 180) + "..."
                    : noiDung}
                </p>

                {quaDai && (
                  <button
                    type="button"
                    className="btn btn-link link-dark fw-semibold p-0 small text-decoration-underline"
                    onClick={() =>
                      setCmtMoRong((prev) =>
                        dangMoRong
                          ? prev.filter((id) => id !== cmt.id)
                          : [...prev, cmt.id],
                      )
                    }
                  >
                    {dangMoRong ? "Thu gọn" : "Xem thêm"}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {arrCmt.length > 4 && (
          <button
            type="button"
            className="btn btn-outline-ink mt-5 px-4"
            onClick={() => setHienTatCaCmt(!hienTatCaCmt)}
          >
            {hienTatCaCmt
              ? "Ẩn bớt bình luận"
              : `Hiển thị tất cả ${arrCmt.length} bình luận`}
          </button>
        )}

        <div className="d-flex gap-3 mt-5">
          {userLogin?.avatar ? (
            <img
              className="rounded-circle object-fit-cover flex-shrink-0"
              style={{ width: 48, height: 48 }}
              src={userLogin.avatar}
              alt="Avatar"
            />
          ) : (
            <div
              className="rounded-circle bg-light d-flex align-items-center justify-content-center fw-semibold flex-shrink-0"
              style={{ width: 48, height: 48 }}
            >
              {(userLogin?.name || "U").charAt(0).toUpperCase()}
            </div>
          )}

          <div className="flex-grow-1">
            <label className="visually-hidden" htmlFor="nd">
              Nội dung bình luận
            </label>

            {!userLogin?.id && (
              <div className="alert alert-warning small">
                Vui lòng{" "}
                <Link to="/login" className="fw-semibold">
                  đăng nhập
                </Link>{" "}
                để gửi bình luận và đánh giá.
              </div>
            )}

            <div className="mb-3">
              <label className="form-label fw-semibold">Đánh giá của bạn</label>

              <div className="d-flex align-items-center gap-2">
                {Array.from({ length: 5 }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    className="border-0 bg-transparent p-0 fs-3"
                    style={{
                      color: index < saoBinhLuan ? "#ffc107" : "#ccc",
                    }}
                    onClick={() => setSaoBinhLuan(index + 1)}
                    aria-label={`Đánh giá ${index + 1} sao`}
                    disabled={!userLogin?.id}
                  >
                    ★
                  </button>
                ))}

                <span className="small text-secondary">
                  {saoBinhLuan > 0
                    ? `${saoBinhLuan}/5 sao`
                    : "Chưa chọn đánh giá"}
                </span>
              </div>
            </div>

            <textarea
              id="noiDungBinhLuan"
              className="form-control"
              rows={4}
              placeholder="Chia sẻ trải nghiệm của bạn..."
              value={noiDungBinhLuan}
              onChange={(event) => setNoiDungBinhLuan(event.target.value)}
              disabled={!userLogin?.id}
            />

            {thongBaoBinhLuan && (
              <div className="alert alert-info py-2 small mt-3" role="alert">
                {thongBaoBinhLuan}
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary mt-3 px-4"
              onClick={handleGuiBinhLuan}
              disabled={!userLogin?.id}
            >
              Thêm bình luận
            </button>
          </div>
        </div>
      </section>

      <hr className="my-5" />

      <section>
        <h2 className="fs-4 fw-semibold mb-4">Những điều cần biết</h2>
        <div className="row g-4 small">
          <div className="col-md-4">
            <strong>Nội quy nhà</strong>

            <ul className="list-unstyled mt-3 lh-lg">
              <li>🕓 Nhận phòng: Sau 14:00</li>
              <li>🕓 Trả phòng: 12:00</li>
              <li>🚪 Tự nhận phòng bằng bàn phím</li>
              <li>👶 Phù hợp với em bé (dưới 2 tuổi)</li>
              <li>🚭 Không hút thuốc</li>
            </ul>
          </div>

          <div className="col-md-4">
            <strong>Y tế và an toàn</strong>

            <ul className="list-unstyled mt-3 lh-lg">
              <li>
                ✨ Đã cam kết thực hiện quy trình vệ sinh tăng cường của Airbnb.{" "}
                <a className="link-dark" href="#veSinh">
                  Tìm hiểu thêm
                </a>
              </li>
              <li>
                🧼 Áp dụng hướng dẫn về giãn cách xã hội và các hướng dẫn khác
                liên quan đến COVID-19 của Airbnb
              </li>
              <li>❗ Không có máy báo khói</li>
            </ul>
          </div>

          <div className="col-md-4">
            <strong>Chính sách hủy</strong>

            <p className="mt-3">
              Hủy trước 2:00 PM ngày 16 thg 4 để được hoàn tiền đầy đủ trừ 30
              ngày đầu tiên và phí dịch vụ.
            </p>
            <a href="#" className="fw-semibold link-dark">
              Thông tin chi tiết ›
            </a>
          </div>
        </div>
      </section>

      <div
        className="modal fade"
        id="allPhotos"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Tất cả ảnh</h5>

              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Đóng"
              />
            </div>

            <div className="modal-body p-3">
              <img
                className="w-100 h-auto rounded-3 d-block"
                src={roomDetail?.hinhAnh}
                alt={roomDetail?.tenPhong || "Ảnh chỗ ở"}
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default RoomDetail;
