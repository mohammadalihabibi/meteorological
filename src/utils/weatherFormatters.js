import { DEFAULT_FALLBACK_CITY, presetCities } from "../data/worldCities";

export function getWeatherIcon(code, time, isDay = null) {
  const hour = time ? Number(time.slice(11, 13)) : 12;
  const night = isDay !== null ? isDay === 0 : hour >= 19 || hour < 6;

  if (code === 0) {
    return night ? "solar:moon-linear" : "solar:sun-linear";
  }

  if ([1, 2].includes(code)) {
    return "solar:cloud-sun-linear";
  }

  if (code === 3) {
    return "solar:cloud-linear";
  }

  if ([45, 48].includes(code)) {
    return "solar:fog-linear";
  }

  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
    return "solar:cloud-rain-linear";
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return "solar:cloud-snowfall-linear";
  }

  if ([95, 96, 99].includes(code)) {
    return "solar:cloud-bolt-linear";
  }

  return "solar:cloud-linear";
}

export function getWeatherIconTone(code, time, isDay = null) {
  const hour = time ? Number(time.slice(11, 13)) : 12;
  const night = isDay !== null ? isDay === 0 : hour >= 19 || hour < 6;

  if (code === 0) {
    if (night) {
      return "text-indigo-500 dark:text-indigo-400";
    }
    return "text-amber-500 dark:text-amber-400";
  }

  if ([1, 2].includes(code)) {
    return "text-amber-500 dark:text-amber-400";
  }

  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
    return "text-sky-600 dark:text-sky-400";
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return "text-sky-600 dark:text-sky-300";
  }

  if ([95, 96, 99].includes(code)) {
    return "text-amber-600 dark:text-amber-400";
  }

  return "text-zinc-500 dark:text-zinc-400";
}

export function getWeatherTextKey(code, time, isDay = null) {
  const hour = time ? Number(time.slice(11, 13)) : 12;
  const night = isDay !== null ? isDay === 0 : hour >= 19 || hour < 6;

  if (code === 0) {
    return night ? "condClearNight" : "condSunny";
  }

  if ([1, 2].includes(code)) {
    return "condPartlyCloudy";
  }

  if (code === 3) {
    return "condCloudy";
  }

  if ([45, 48].includes(code)) {
    return "condFog";
  }

  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
    return "condRain";
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return "condSnow";
  }

  if ([95, 96, 99].includes(code)) {
    return "condStorm";
  }

  return "condUnknown";
}

export function getWindDirectionKey(degrees) {
  if (degrees == null || Number.isNaN(Number(degrees))) return null;
  const dirs = [
    "dirN",
    "dirNE",
    "dirE",
    "dirSE",
    "dirS",
    "dirSW",
    "dirW",
    "dirNW",
  ];
  const index = Math.round((((Number(degrees) % 360) + 360) % 360) / 45) % 8;
  return dirs[index];
}

export function getUvLevelKey(uv) {
  if (uv == null) return "condUnknown";
  if (uv < 3) return "uvLow";
  if (uv < 6) return "uvModerate";
  if (uv < 8) return "uvHigh";
  if (uv < 11) return "uvVeryHigh";
  return "uvExtreme";
}

export function getUvToneClass(uv) {
  if (uv == null) return "text-zinc-500";
  if (uv < 3) return "text-emerald-600 dark:text-emerald-400";
  if (uv < 6) return "text-amber-600 dark:text-amber-400";
  if (uv < 8) return "text-orange-600 dark:text-orange-400";
  return "text-red-600 dark:text-red-400";
}

export function getAqiMeta(aqi) {
  if (aqi == null) {
    return {
      key: "condUnknown",
      tone: "text-zinc-500 dark:text-zinc-400",
      bar: "bg-zinc-400",
      pct: 0,
    };
  }
  const pct = Math.min(Math.max((aqi / 200) * 100, 6), 100);
  if (aqi <= 50) {
    return {
      key: "aqiGood",
      tone: "text-emerald-600 dark:text-emerald-400",
      bar: "bg-emerald-500",
      pct,
    };
  }
  if (aqi <= 100) {
    return {
      key: "aqiModerate",
      tone: "text-amber-600 dark:text-amber-400",
      bar: "bg-amber-500",
      pct,
    };
  }
  if (aqi <= 150) {
    return {
      key: "aqiSensitive",
      tone: "text-orange-600 dark:text-orange-400",
      bar: "bg-orange-500",
      pct,
    };
  }
  return {
    key: "aqiUnhealthy",
    tone: "text-red-600 dark:text-red-400",
    bar: "bg-red-500",
    pct,
  };
}

export function getCurrentHourInTimezone(timeZone = "UTC") {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());

    const hourPart = parts.find((part) => part.type === "hour");
    return Number(hourPart?.value ?? 0);
  } catch {
    return new Date().getHours();
  }
}

export function getCurrentMinutesInTimezone(timeZone = "UTC") {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());

    const h = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
    const m = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
    return h * 60 + m;
  } catch {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  }
}

export function getCurrentDateInTimezone(timeZone = "UTC") {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());

    const year = parts.find((part) => part.type === "year")?.value;
    const month = parts.find((part) => part.type === "month")?.value;
    const day = parts.find((part) => part.type === "day")?.value;

    return `${year}-${month}-${day}`;
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function getCurrentTimeFormatted(timeZone = "UTC", locale = "en-US") {
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "";
  }
}

export function formatCoord(lat, lon) {
  if (lat == null || lon == null) return "";
  const latDir = lat >= 0 ? "N" : "S";
  const lonDir = lon >= 0 ? "E" : "W";
  return `${Math.abs(Number(lat)).toFixed(2)}° ${latDir}, ${Math.abs(Number(lon)).toFixed(2)}° ${lonDir}`;
}

export function getLocalizedCityName(city, language = "en") {
  if (!city) return "";
  if (city.names?.[language]) {
    return city.names[language];
  }
  const presetMatch = presetCities.find(
    (p) =>
      Math.abs(p.lat - Number(city.lat)) < 0.15 &&
      Math.abs(p.lon - Number(city.lon)) < 0.15,
  );
  if (presetMatch?.names?.[language]) {
    return presetMatch.names[language];
  }
  return city.name || "";
}

export function getLocalizedCountryName(city, language = "en") {
  if (!city) return "";
  const code =
    city.countryCode ||
    presetCities.find(
      (p) =>
        Math.abs(p.lat - Number(city.lat)) < 0.15 &&
        Math.abs(p.lon - Number(city.lon)) < 0.15,
    )?.countryCode;

  if (code) {
    try {
      const displayNames = new Intl.DisplayNames([language], {
        type: "region",
      });
      const localized = displayNames.of(code.toUpperCase());
      if (localized) return localized;
    } catch {
      // ignore unsupported locale
    }
  }

  return city.country || "";
}

export function normalizeCity(input) {
  if (!input) return null;

  if (typeof input === "string") {
    const match = presetCities.find(
      (c) =>
        c.name === input ||
        Object.values(c.names || {}).includes(input),
    );
    return match || null;
  }

  const name = input.name || input.city;
  if (typeof input.lat === "number" && typeof input.lon === "number" && name) {
    const presetMatch = presetCities.find(
      (c) =>
        Math.abs(c.lat - input.lat) < 0.1 && Math.abs(c.lon - input.lon) < 0.1,
    );

    return {
      name,
      country: input.country || presetMatch?.country || "",
      countryCode: input.countryCode || presetMatch?.countryCode || "",
      admin1: input.admin1 || "",
      lat: input.lat,
      lon: input.lon,
      names: input.names || presetMatch?.names || undefined,
      isDetected: Boolean(input.isDetected),
    };
  }

  if (name) {
    const match = presetCities.find(
      (c) =>
        c.name === name ||
        Object.values(c.names || {}).includes(name),
    );
    return match || null;
  }

  return null;
}

export function getCityKey(city) {
  if (!city) return "";
  return `${Number(city.lat).toFixed(2)}_${Number(city.lon).toFixed(2)}`;
}

export function isSameCity(a, b) {
  if (!a || !b) return false;
  return (
    Math.abs(Number(a.lat) - Number(b.lat)) < 0.08 &&
    Math.abs(Number(a.lon) - Number(b.lon)) < 0.08
  );
}

export function readSelectedCity() {
  try {
    const raw = localStorage.getItem("selectedCityData");
    if (raw) {
      const parsed = normalizeCity(JSON.parse(raw));
      if (parsed) return parsed;
    }
  } catch {
    // ignore malformed storage
  }

  const legacyName = localStorage.getItem("selectedCity");
  if (legacyName) {
    const matched = normalizeCity(legacyName);
    if (matched) return matched;
  }

  return DEFAULT_FALLBACK_CITY;
}

export function writeSelectedCity(city, { dispatch = true } = {}) {
  const normalized = normalizeCity(city);
  if (!normalized) return;

  localStorage.setItem("selectedCityData", JSON.stringify(normalized));
  localStorage.setItem("selectedCity", normalized.name);

  if (dispatch) {
    window.dispatchEvent(new Event("cityChanged"));
  }
}

export function isAutoLocationEnabled() {
  return localStorage.getItem("autoLocation") !== "false";
}

export function setAutoLocationEnabled(enabled) {
  localStorage.setItem("autoLocation", enabled ? "true" : "false");
}

export function readFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem("favorites"));
    if (!Array.isArray(saved)) return [];
    return saved.map(normalizeCity).filter(Boolean);
  } catch {
    return [];
  }
}

export function writeFavorites(nextFavorites) {
  const normalized = nextFavorites.map(normalizeCity).filter(Boolean);
  localStorage.setItem("favorites", JSON.stringify(normalized));
  window.dispatchEvent(new Event("favoritesChanged"));
}
