import axios from "axios";

const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";
const AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

export const getWeather = async (latitude, longitude) => {
  if (
    latitude === undefined ||
    latitude === null ||
    longitude === undefined ||
    longitude === null
  ) {
    throw new Error("Coordinates are required.");
  }

  try {
    const [forecastResult, aqiResult] = await Promise.allSettled([
      axios.get(WEATHER_URL, {
        params: {
          latitude,
          longitude,
          current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "is_day",
            "precipitation",
            "weather_code",
            "cloud_cover",
            "pressure_msl",
            "wind_speed_10m",
            "wind_direction_10m",
            "wind_gusts_10m",
            "dew_point_2m",
            "visibility",
            "uv_index",
          ].join(","),
          hourly: [
            "temperature_2m",
            "weather_code",
            "precipitation_probability",
            "precipitation",
            "uv_index",
            "wind_speed_10m",
            "relative_humidity_2m",
          ].join(","),
          daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "apparent_temperature_max",
            "apparent_temperature_min",
            "sunrise",
            "sunset",
            "uv_index_max",
            "precipitation_sum",
            "precipitation_probability_max",
            "wind_speed_10m_max",
            "wind_gusts_10m_max",
            "wind_direction_10m_dominant",
          ].join(","),
          forecast_days: 10,
          temperature_unit: "celsius",
          wind_speed_unit: "kmh",
          timezone: "auto",
        },
        timeout: 10000,
      }),
      axios.get(AIR_QUALITY_URL, {
        params: {
          latitude,
          longitude,
          current: [
            "us_aqi",
            "european_aqi",
            "pm2_5",
            "pm10",
            "ozone",
            "nitrogen_dioxide",
          ].join(","),
          timezone: "auto",
        },
        timeout: 6000,
      }),
    ]);

    if (forecastResult.status === "rejected") {
      throw forecastResult.reason;
    }

    const data = forecastResult.value.data;
    const airQuality =
      aqiResult.status === "fulfilled"
        ? aqiResult.value.data?.current || null
        : null;

    return {
      ...data,
      airQuality,
    };
  } catch (error) {
    console.error("Weather API error:", error);

    throw new Error(
      error.response?.data?.reason || "Failed to fetch weather data.",
      { cause: error },
    );
  }
};

export const searchGlobalCities = async (query, language = "en", signal) => {
  const trimmed = query?.trim();
  if (!trimmed) return [];

  const { data } = await axios.get(GEOCODING_URL, {
    params: {
      name: trimmed,
      count: 10,
      language,
      format: "json",
    },
    signal,
  });

  if (!Array.isArray(data?.results)) {
    return [];
  }

  return data.results.map((item) => ({
    name: item.name,
    country: item.country || item.country_code || "",
    countryCode: item.country_code ? item.country_code.toUpperCase() : "",
    admin1: item.admin1 || "",
    lat: item.latitude,
    lon: item.longitude,
  }));
};

export const reverseGeocode = async (latitude, longitude, language = "en") => {
  // Primary: BigDataCloud (fast, CORS-friendly, multilingual)
  try {
    const { data } = await axios.get(
      "https://api.bigdatacloud.net/data/reverse-geocode-client",
      {
        params: {
          latitude,
          longitude,
          localityLanguage: language,
        },
        timeout: 4500,
      },
    );

    const cityName =
      data?.city || data?.locality || data?.principalSubdivision || "";

    if (cityName) {
      return {
        name: cityName,
        country: data?.countryName || "",
        countryCode: data?.countryCode ? data.countryCode.toUpperCase() : "",
        admin1: data?.principalSubdivision || "",
        lat: latitude,
        lon: longitude,
        isDetected: true,
      };
    }
  } catch {
    // Fall through to Nominatim
  }

  // Secondary: OpenStreetMap Nominatim
  try {
    const { data } = await axios.get(
      "https://nominatim.openstreetmap.org/reverse",
      {
        params: {
          format: "jsonv2",
          lat: latitude,
          lon: longitude,
          "accept-language": language,
        },
        timeout: 4500,
      },
    );

    const addr = data?.address || {};
    const cityName =
      addr.city ||
      addr.town ||
      addr.village ||
      addr.municipality ||
      addr.county ||
      addr.state ||
      "";

    if (cityName) {
      return {
        name: cityName,
        country: addr.country || "",
        countryCode: addr.country_code ? addr.country_code.toUpperCase() : "",
        admin1: addr.state || "",
        lat: latitude,
        lon: longitude,
        isDetected: true,
      };
    }
  } catch {
    // Ignore
  }

  return null;
};

export function getBrowserPosition(timeout = 7000) {
  return new Promise((resolve, reject) => {
    if (!navigator?.geolocation) {
      reject(new Error("Geolocation unavailable"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => resolve(position.coords),
      (err) => reject(err),
      { enableHighAccuracy: false, timeout, maximumAge: 300000 },
    );
  });
}

async function detectViaIPRace(language = "en") {
  const providers = [
    // 1. BigDataCloud keyless client-side IP + localized city lookup
    async () => {
      const { data } = await axios.get(
        "https://api.bigdatacloud.net/data/reverse-geocode-client",
        {
          params: { localityLanguage: language },
          timeout: 4000,
        },
      );
      const lat = Number(data?.latitude);
      const lon = Number(data?.longitude);
      const name = data?.city || data?.locality || data?.principalSubdivision || "";
      if (!Number.isFinite(lat) || !Number.isFinite(lon) || !name) {
        throw new Error("Invalid bigdatacloud IP");
      }
      return {
        name,
        country: data?.countryName || "",
        countryCode: data?.countryCode ? data.countryCode.toUpperCase() : "",
        lat,
        lon,
        alreadyLocalized: true,
      };
    },
    // 2. FreeIPAPI v1
    async () => {
      const { data } = await axios.get("https://free.freeipapi.com/api/v1/json", {
        timeout: 4000,
      });
      const lat = Number(data?.latitude);
      const lon = Number(data?.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        throw new Error("Invalid freeipapi");
      }
      return {
        name: data?.cityName || data?.regionName || "",
        country: data?.countryName || "",
        countryCode: data?.countryCode ? data.countryCode.toUpperCase() : "",
        lat,
        lon,
      };
    },
    // 3. GeoIPLookup.io
    async () => {
      const { data } = await axios.get("https://json.geoiplookup.io/", {
        timeout: 4000,
      });
      const lat = Number(data?.latitude);
      const lon = Number(data?.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        throw new Error("Invalid geoiplookup");
      }
      return {
        name: data?.city || data?.region || "",
        country: data?.country_name || "",
        countryCode: data?.country_code ? data.country_code.toUpperCase() : "",
        lat,
        lon,
      };
    },
    // 4. GeoJS
    async () => {
      const { data } = await axios.get("https://get.geojs.io/v1/ip/geo.json", {
        timeout: 4000,
      });
      const lat = Number(data?.latitude);
      const lon = Number(data?.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        throw new Error("Invalid geojs");
      }
      return {
        name: data?.city || data?.region || "",
        country: data?.country || "",
        countryCode: data?.country_code ? data.country_code.toUpperCase() : "",
        lat,
        lon,
      };
    },
    // 5. ipwho.is
    async () => {
      const { data } = await axios.get("https://ipwho.is/", { timeout: 4000 });
      if (data?.success === false) throw new Error("ipwho failed");
      const lat = Number(data?.latitude);
      const lon = Number(data?.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        throw new Error("Invalid ipwho");
      }
      return {
        name: data?.city || data?.region || "",
        country: data?.country || "",
        countryCode: data?.country_code ? data.country_code.toUpperCase() : "",
        lat,
        lon,
      };
    },
    // 6. ipapi.co
    async () => {
      const { data } = await axios.get("https://ipapi.co/json/", {
        timeout: 4000,
      });
      const lat = Number(data?.latitude);
      const lon = Number(data?.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        throw new Error("Invalid ipapi");
      }
      return {
        name: data?.city || data?.region || "",
        country: data?.country_name || "",
        countryCode: data?.country_code ? data.country_code.toUpperCase() : "",
        lat,
        lon,
      };
    },
  ];

  return Promise.any(providers.map((fn) => fn()));
}

export const detectVisitorCity = async (language = "en") => {
  // 1. If browser geolocation is already granted, use exact GPS coordinates silently
  try {
    if (navigator?.permissions?.query) {
      const perm = await navigator.permissions.query({ name: "geolocation" });
      if (perm.state === "granted") {
        const coords = await getBrowserPosition(5000);
        const localized = await reverseGeocode(
          coords.latitude,
          coords.longitude,
          language,
        );
        if (localized) return localized;
        return {
          name: `${coords.latitude.toFixed(2)}, ${coords.longitude.toFixed(2)}`,
          country: "",
          countryCode: "",
          lat: coords.latitude,
          lon: coords.longitude,
          isDetected: true,
        };
      }
    }
  } catch {
    // Continue to IP race
  }

  // 2. Race all HTTPS CORS IP geolocation providers in parallel
  try {
    const geo = await detectViaIPRace(language);
    if (geo) {
      if (geo.alreadyLocalized && geo.name) {
        return {
          name: geo.name,
          country: geo.country,
          countryCode: geo.countryCode,
          lat: geo.lat,
          lon: geo.lon,
          isDetected: true,
        };
      }

      const localized = await reverseGeocode(geo.lat, geo.lon, language);
      if (localized?.name) {
        return {
          ...localized,
          country: localized.country || geo.country,
          countryCode: localized.countryCode || geo.countryCode,
          isDetected: true,
        };
      }

      if (geo.name) {
        return {
          name: geo.name,
          country: geo.country,
          countryCode: geo.countryCode,
          lat: geo.lat,
          lon: geo.lon,
          isDetected: true,
        };
      }
    }
  } catch {
    // All IP providers failed or blocked
  }

  return null;
};

export const detectBrowserGPSCity = async (language = "en") => {
  try {
    const coords = await getBrowserPosition(8000);
    const localized = await reverseGeocode(
      coords.latitude,
      coords.longitude,
      language,
    );
    if (localized) return localized;
    return {
      name: `${coords.latitude.toFixed(2)}, ${coords.longitude.toFixed(2)}`,
      country: "",
      countryCode: "",
      lat: coords.latitude,
      lon: coords.longitude,
      isDetected: true,
    };
  } catch {
    return detectVisitorCity(language);
  }
};

export default getWeather;
