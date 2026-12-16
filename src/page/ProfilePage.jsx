import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EditProfile from "./EditProfile";
import useRedux from "../customhooks/useRedux";
import {
  getUserProfileApi,
  uploadAvatarApi,
} from "../redux/reducer/userReducer";
import { getDSPhongDaThueMiddlew } from "../redux/reducer/datPhongReducer";
import {
  getChiTietPhongMiddlew,
  toggleFavoriteRoomMiddlew,
} from "../redux/reducer/phongReducer";
import { getViTriMiddlew } from "../redux/reducer/viTriReducer";
import { getAllCmtMiddlew } from "../redux/reducer/binhLuanReducer";
import { getRoomAmenities } from "../utils/roomUtils";
import { formatCommentDate, formatBirthday } from "../utils/dateUtils";

const ProfilePage = () => {
  const { rootState, dispatch } = useRedux();
  const navigate = useNavigate();

  const [arrRentalRoom, setArrRentalRoom] = useState([]);
  const [arrUserCmt, setArrUserCmt] = useState([]);
  const [showReviews, setShowReviews] = useState(false);
  const [showRentals, setShowRentals] = useState(false);

  const avatarInputRef = useRef(null);

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState("");

  const userLogin = rootState.userReducer.userLogin;
  const userProfile = rootState.userReducer.userProfile;
  const arrRentedRoom = rootState.datPhongReducer.arrRentedRoom;
  const arrLocation = rootState.viTriReducer.arrLocation;
  const arrFavoriteRoomId = rootState.phongReducer.arrFavoriteRoomId;

  const profile = userProfile?.id ? userProfile : userLogin;
  const avatarLetter = profile?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  const averageRating = arrUserCmt.length
    ? arrUserCmt.reduce(
        (sum, comment) =>
          sum + Math.min(5, Math.max(0, Number(comment.saoBinhLuan) || 0)),
        0,
      ) / arrUserCmt.length
    : 0;

  useEffect(() => {
    if (!userLogin?.id) {
      navigate("/login", { replace: true });
      return;
    }

    dispatch(getUserProfileApi(userLogin.id));
    dispatch(getDSPhongDaThueMiddlew(userLogin.id));
    dispatch(getViTriMiddlew());
  }, [dispatch, navigate, userLogin?.id]);

  useEffect(() => {
    if (!arrRentedRoom.length) {
      setArrRentalRoom([]);
      return;
    }

    let isMounted = true;

    const getRentalRoom = async () => {
      const result = await Promise.all(
        arrRentedRoom.map(async (booking) => {
          try {
            const room = await dispatch(
              getChiTietPhongMiddlew(booking.maPhong),
            );

            return room ? { ...booking, room } : null;
          } catch (error) {
            console.log("Lỗi lấy chi tiết phòng:", error);
            return null;
          }
        }),
      );

      if (isMounted) {
        setArrRentalRoom(result.filter(Boolean));
      }
    };

    getRentalRoom();

    return () => {
      isMounted = false;
    };
  }, [arrRentedRoom, dispatch]);

  useEffect(() => {
    if (!userLogin?.id) {
      setArrUserCmt([]);
      return;
    }

    let isMounted = true;

    const getUserComments = async () => {
      try {
        const comments = await dispatch(getAllCmtMiddlew());

        const userComments = (Array.isArray(comments) ? comments : []).filter(
          (comment) => String(comment.maNguoiBinhLuan) === String(userLogin.id),
        );

        console.log(
          userComments.map((c) => ({
            id: c.id,
            maPhong: c.maPhong,
            ngay: c.ngayBinhLuan,
          })),
        );

        const result = await Promise.all(
          userComments.map(async (comment) => {
            try {
              const room = await dispatch(
                getChiTietPhongMiddlew(comment.maPhong),
              );

              return {
                ...comment,
                room,
              };
            } catch (error) {
              console.log("Lỗi lấy thông tin phòng của bình luận:", error);

              return {
                ...comment,
                room: null,
              };
            }
          }),
        );

        if (isMounted) {
          setArrUserCmt(result);
        }
      } catch (error) {
        console.log("Lỗi lấy danh sách đánh giá:", error);

        if (isMounted) {
          setArrUserCmt([]);
        }
      }
    };

    getUserComments();

    return () => {
      isMounted = false;
    };
  }, [dispatch, userLogin?.id]);

  const handleChooseAvatar = () => {
    avatarInputRef.current?.click();
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAvatarMessage("Vui lòng chọn file hình ảnh!");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setAvatarMessage("Dung lượng ảnh không được vượt quá 5MB!");
      event.target.value = "";
      return;
    }

    try {
      setIsUploadingAvatar(true);
      setAvatarMessage("");

      await dispatch(uploadAvatarApi(file));

      setAvatarMessage("Cập nhật ảnh đại diện thành công!");
    } catch (error) {
      setAvatarMessage(error.message || "Cập nhật ảnh đại diện thất bại!");
    } finally {
      setIsUploadingAvatar(false);

      event.target.value = "";
    }
  };

  if (!userLogin?.id) return null;

  return (
    <>
      <main className="container py-5">
        <div className="row g-5">
          <aside className="col-lg-4">
            <div className="profile-card">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={`Ảnh đại diện của ${profile.name || "người dùng"}`}
                  className="avatar-large"
                  style={{ objectFit: "cover" }}
                />
              ) : (
                <div className="avatar-large">{avatarLetter}</div>
              )}

              <input
                type="file"
                accept="image/*"
                ref={avatarInputRef}
                onChange={handleAvatarChange}
                style={{ display: "none" }}
              />

              <div className="text-center mt-3">
                <input
                  type="file"
                  accept="image/*"
                  ref={avatarInputRef}
                  onChange={handleAvatarChange}
                  hidden
                />

                <button
                  type="button"
                  className="btn btn-link profile-link link-dark text-decoration-underline"
                  onClick={handleChooseAvatar}
                  disabled={isUploadingAvatar}
                >
                  {isUploadingAvatar ? "Đang tải ảnh..." : "Cập nhật ảnh"}
                </button>

                {avatarMessage && (
                  <p className="small text-secondary mt-2 mb-0">
                    {avatarMessage}
                  </p>
                )}
              </div>

              <hr className="my-4" />

              <div className="mb-3">
                <div className="fs-4">
                  <i className="fa-solid fa-user-check"></i>
                </div>

                <h2 className="h6 fw-bold mt-2">Xác minh danh tính</h2>

                <p className="small text-secondary">
                  Xác thực danh tính của bạn với huy hiệu xác minh danh tính.
                </p>

                <button
                  type="button"
                  className="btn btn-outline-dark btn-sm px-4"
                >
                  Nhận huy hiệu
                </button>
              </div>

              <hr className="my-4" />

              <h2 className="h5 fw-bold">{userProfile.name} đã xác nhận</h2>

              <p className="small mb-0">
                {profile?.email
                  ? `✓　${profile.email}`
                  : "✕　Chưa cập nhật email"}
              </p>
            </div>
          </aside>

          <section className="col-lg-8">
            <div className="d-flex justify-content-between align-items-start gap-3">
              <div>
                <h1 className="h2 fw-bold mb-1">
                  Xin chào, tôi là {profile.name || "User"}
                </h1>

                <p className="text-secondary small">
                  Bắt đầu tham gia vào 2021
                </p>
              </div>

              <button
                type="button"
                className="btn btn-outline-dark btn-sm rounded-pill"
                data-bs-toggle="modal"
                data-bs-target="#suaHoSo"
              >
                Chỉnh sửa hồ sơ
              </button>
            </div>

            <div className="profile-info-section py-4 border-bottom">
              <div className="profile-info-header mb-4">
                <h2 className="h4 fw-bold mb-2">Thông tin cá nhân</h2>
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <div className="profile-info-item">
                    <div className="profile-info-label">Họ và tên</div>
                    <div className="profile-info-value">
                      {profile.name || "Chưa cập nhật"}
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="profile-info-item">
                    <div className="profile-info-label">Email</div>
                    <div className="profile-info-value text-break">
                      {profile.email || "Chưa cập nhật"}
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="profile-info-item">
                    <div className="profile-info-label">Số điện thoại</div>
                    <div className="profile-info-value">
                      {profile.phone || "Chưa cập nhật"}
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="profile-info-item">
                    <div className="profile-info-label">Ngày sinh</div>
                    <div className="profile-info-value">
                      {formatBirthday(profile.birthday)}
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="profile-info-item">
                    <div className="profile-info-label">Giới tính</div>
                    <div className="profile-info-value">
                      {typeof profile.gender === "boolean"
                        ? profile.gender
                          ? "Nam"
                          : "Nữ"
                        : "Chưa cập nhật"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <section className="py-4 border-bottom" id="reviews">
              <h2 className="h5 fw-bold">
                {arrUserCmt.length > 0
                  ? `★ ${averageRating.toLocaleString("vi-VN", {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    })} · ${arrUserCmt.length} đánh giá`
                  : "Chưa có đánh giá"}
              </h2>

              <p className="small text-secondary mt-2 mb-3">
                {arrUserCmt.length > 0
                  ? `Bạn đã viết ${arrUserCmt.length} đánh giá.`
                  : "Bạn chưa có đánh giá nào."}
              </p>

              <button
                type="button"
                className="w-100 p-0 border-0 bg-transparent text-body text-start d-flex justify-content-between align-items-center gap-3"
                onClick={() => setShowReviews((prev) => !prev)}
                disabled={arrUserCmt.length === 0}
                aria-expanded={showReviews}
                aria-controls="reviews-list"
              >
                {arrUserCmt.length > 0 && (
                  <i
                    className="fa-solid fa-chevron-down text-secondary"
                    style={{
                      transition: "transform 0.25s ease",
                      transform: showReviews
                        ? "rotate(180deg)"
                        : "rotate(0deg)",
                    }}
                    aria-hidden="true"
                  />
                )}
              </button>

              {showReviews && arrUserCmt.length > 0 && (
                <div id="reviews-list" className="mt-3">
                  {arrUserCmt.map((comment) => {
                    const rating = Math.max(
                      0,
                      Math.min(5, Math.round(Number(comment.saoBinhLuan) || 0)),
                    );

                    return (
                      <article className="py-3 border-top" key={comment.id}>
                        <div className="d-flex justify-content-between align-items-center gap-2">
                          <h3 className="h6 fw-bold mb-1">
                            {profile.name || "User"}
                          </h3>

                          <span className="small text-secondary">
                            {formatCommentDate(comment.ngayBinhLuan)}
                          </span>
                        </div>

                        <p className="small text-secondary mb-2">
                          Đánh giá phòng:{" "}
                          <Link
                            to={`/room-detail/${comment.maPhong}`}
                            className="link-dark"
                          >
                            {comment.room?.tenPhong ||
                              `Phòng ${comment.maPhong}`}
                          </Link>
                        </p>

                        <div className="mb-2">
                          <span className="text-warning">
                            {"★".repeat(rating)}
                          </span>

                          <span className="text-secondary">
                            {"☆".repeat(5 - rating)}
                          </span>

                          <span className="small text-secondary ms-2">
                            {rating}/5
                          </span>
                        </div>

                        <p className="mb-0">
                          {comment.noiDung || "Không có nội dung đánh giá."}
                        </p>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="pt-4" id="rentals">
              <h2 className="h4 fw-bold mb-3">Phòng đã thuê</h2>

              <button
                type="button"
                className="w-100 p-0 border-0 bg-transparent text-body text-start d-flex justify-content-between align-items-center gap-3"
                onClick={() => setShowRentals((prev) => !prev)}
                disabled={arrRentalRoom.length === 0}
                aria-expanded={showRentals}
                aria-controls="rentals-list"
              >
                {arrRentalRoom.length > 0 && (
                  <i
                    className="fa-solid fa-chevron-down text-secondary"
                    style={{
                      transition: "transform 0.25s ease",
                      transform: showRentals
                        ? "rotate(180deg)"
                        : "rotate(0deg)",
                    }}
                    aria-hidden="true"
                  />
                )}
              </button>

              {showRentals && arrRentalRoom.length > 0 && (
                <div id="rentals-list" className="mt-3">
                  {arrRentalRoom.map((booking, index) => {
                    const room = booking.room;

                    const bookingState = {
                      id: booking.id,
                      maPhong: booking.maPhong,
                      maNguoiDung: booking.maNguoiDung,
                      ngayDen: booking.ngayDen,
                      ngayDi: booking.ngayDi,
                      soLuongKhach: booking.soLuongKhach,
                    };

                    const isFavorite = arrFavoriteRoomId.includes(room.id);

                    const location = arrLocation.find(
                      (item) => String(item.id) === String(room.maViTri),
                    );

                    const locationName =
                      location?.tinhThanh ||
                      location?.tenViTri ||
                      "Chưa cập nhật địa điểm";

                    return (
                      <article
                        className="rental-card"
                        key={booking.id || `${room.id}-${index}`}
                      >
                        <Link to={`/room-detail/${room.id}`}>
                          {room.hinhAnh ? (
                            <img
                              src={room.hinhAnh}
                              alt={room.tenPhong || "Hình ảnh phòng"}
                            />
                          ) : (
                            <div className="bg-light text-secondary p-4">
                              Chưa có hình ảnh
                            </div>
                          )}
                        </Link>

                        <div>
                          <div className="d-flex justify-content-between">
                            <div>
                              <div className="small text-secondary">
                                Toàn bộ căn hộ dịch vụ tại {locationName}
                              </div>

                              <Link
                                to={`/room-detail/${room.id}`}
                                state={{ booking: bookingState }}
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
                                isFavorite
                                  ? "Bỏ khỏi yêu thích"
                                  : "Lưu vào yêu thích"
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

                          <p className="small text-secondary mb-1">
                            {room.khach || 0} khách · {room.phongNgu || 0} phòng
                            ngủ · {room.giuong || 0} giường ·{" "}
                            {room.phongTam || 0} phòng tắm
                            <br />
                            {getRoomAmenities(room).join(" · ")}
                          </p>

                          <div className="mt-auto text-end">
                            <span className="fw-bold fs-5">
                              $
                              {Number(room.giaTien).toLocaleString("en-US") ||
                                0}
                            </span>{" "}
                            / đêm
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </section>
        </div>
      </main>

      <EditProfile />
    </>
  );
};

export default ProfilePage;
