import { useEffect, useState } from "react";
import {
  locationAPI,
  getLocationError,
  unwrapLocationResponse,
} from "../../api/locationAPI";

export default function LocationForm({ location, onSuccess, onCancel }) {
  const [form, setForm] = useState({
    tenViTri: "",
    tinhThanh: "",
    quocGia: "",
    hinhAnh: "",
  });

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm({
      tenViTri: location?.tenViTri || "",
      tinhThanh: location?.tinhThanh || "",
      quocGia: location?.quocGia || "",
      hinhAnh: location?.hinhAnh || "",
    });

    setFile(null);
    setPreview(location?.hinhAnh || "");
  }, [location]);

  useEffect(() => {
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      alert("Vui lòng chọn file hình ảnh.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      alert("Dung lượng ảnh không được vượt quá 5MB.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !form.tenViTri.trim() ||
      !form.tinhThanh.trim() ||
      !form.quocGia.trim()
    ) {
      alert("Vui lòng nhập đầy đủ thông tin địa điểm.");
      return;
    }

    let locationSaved = false;

    try {
      setLoading(true);

      const payload = {
        id: location?.id || 0,
        tenViTri: form.tenViTri.trim(),
        tinhThanh: form.tinhThanh.trim(),
        quocGia: form.quocGia.trim(),
        hinhAnh: form.hinhAnh || "",
      };

      let locationId = location?.id ?? location?.maViTri;

      if (locationId) {
        await locationAPI.update(locationId, payload);
        locationSaved = true;
      } else {
        const response = await locationAPI.create(payload);
        locationSaved = true;

        const result = unwrapLocationResponse(response);

        locationId =
          result?.id ??
          result?.maViTri ??
          result?.data?.id ??
          result?.data?.maViTri ??
          response?.data?.id;

        if (file && !locationId) {
          throw new Error(
            "Đã tạo địa điểm nhưng API không trả về ID. Không thể upload ảnh. Hãy kiểm tra phản hồi API tạo địa điểm.",
          );
        }
      }

      if (file) {
        await locationAPI.uploadImage(locationId, file);
      }

      onSuccess?.(
        locationSaved
          ? file
            ? "Lưu địa điểm và upload ảnh thành công."
            : "Lưu địa điểm thành công."
          : "Đã hoàn tất.",
      );
    } catch (error) {
      const message = getLocationError(error);

      if (locationSaved && file) {
        alert(
          `Thông tin địa điểm đã được lưu, nhưng upload ảnh chưa thành công.\n${message}`,
        );
      } else {
        alert(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="lm-form" onSubmit={handleSubmit}>
      <div className="lm-field">
        Tên địa điểm *
        <input
          name="tenViTri"
          value={form.tenViTri}
          onChange={handleChange}
          placeholder="Ví dụ: Hồ Gươm"
          required
        />
      </div>

      <div className="lm-form-grid">
        <label className="lm-field">
          Tỉnh thành *
          <input
            name="tinhThanh"
            value={form.tinhThanh}
            onChange={handleChange}
            placeholder="Ví dụ: Hà Nội"
            required
          />
        </label>

        <label className="lm-field">
          Quốc gia *
          <input
            name="quocGia"
            value={form.quocGia}
            onChange={handleChange}
            placeholder="Ví dụ: Việt Nam"
            required
          />
        </label>
      </div>

      <div className="lm-field">
        Hình ảnh địa điểm
        <div className="lm-upload">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
          />

          <small>Chọn ảnh PNG, JPG hoặc WEBP. Dung lượng tối đa 5MB.</small>
        </div>
        {preview && (
          <div className="lm-preview">
            <img src={preview} alt="Xem trước địa điểm" />

            {file && (
              <button type="button" onClick={() => setFile(null)}>
                Bỏ ảnh mới chọn
              </button>
            )}
          </div>
        )}
      </div>

      <div className="lm-modal-actions">
        <button
          type="button"
          className="lm-btn lm-btn-light"
          onClick={onCancel}
          disabled={loading}
        >
          Hủy
        </button>

        <button
          type="submit"
          className="lm-btn lm-btn-primary"
          disabled={loading}
        >
          {loading ? (
            <>
              <i className="fa-solid fa-spinner fa-spin" />
              Đang lưu...
            </>
          ) : (
            <>
              <i className="fa-solid fa-floppy-disk" />
              {location ? "Lưu thay đổi" : "Thêm địa điểm"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
