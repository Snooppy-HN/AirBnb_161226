import { normalizeText } from "./locationUtils";
import {
  DEFAULT_MAP_CENTER,
  CITY_CENTERS,
  AMENITIES_LIST,
} from "../constants/uiConstants";

export const getRoomAmenities = (room) => {
  return AMENITIES_LIST.filter((amenity) => room[amenity.field] === true)
    .map((amenity) => amenity.label)
    .filter((label, index, list) => list.indexOf(label) === index);
};

export const getLocationCenter = (location) => {
  const locationName = normalizeText(
    location?.tinhThanh || location?.tenViTri || location?.name || "",
  );

  const matchedCity = CITY_CENTERS.find((city) =>
    locationName.includes(city.name),
  );

  return matchedCity ? matchedCity.center : DEFAULT_MAP_CENTER;
};
