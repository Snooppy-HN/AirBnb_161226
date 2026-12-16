export const normalizeText = (value = "") => {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
};

export const getCitySlug = (cityName = "") => {
  return normalizeText(cityName)
    .replace(/^(thanh pho|tinh|tp)\.?\s*/, "")
    .replace(/\s+/g, "-");
};

export const formatLocation = (location) => {
  return [location.tenViTri, location.tinhThanh, location.quocGia]
    .filter(Boolean)
    .join(", ");
};
