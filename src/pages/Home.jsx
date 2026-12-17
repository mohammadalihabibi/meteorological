import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@iconify/react";

import {
  detectBrowserGPSCity,
  detectVisitorCity,
  getBrowserPosition,
  getWeather,
  reverseGeocode,
} from "../services/weatherApi";
import { popularWorldCities } from "../data/worldCities";
import { useLanguage } from "../context/useLanguage";
import { useUnits } from "../context/useUnits";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  getCityKey,
  getLocalizedCityName,
  getWeatherTextKey,
  isAutoLocationEnabled,
  isSameCity,
  readFavorites,
  readSelectedCity,
  writeSelectedCity,
} from "../utils/weatherFormatters";

import HeroWeather from "../components/HeroWeather";
import WeatherStats from "../components/WeatherStats";
import TodaySummary from "../components/TodaySummary";
import HourlyForecast from "../components/HourlyForecast";
import TenDaysForecast from "../components/TenDaysForecast";
import WeatherRadarMap from "../components/WeatherRadarMap";
import SearchCity from "../components/SearchCity";

function Home() {
  const { language, t } = useLanguage();
  const { formatTemp } = useUnits();

  const shouldAutoDetectOnMount =
    isAutoLocationEnabled() &&
    sessionStorage.getItem("manualCityChosen") !== "true";

  const [selectedCity, setSelectedCity] = useState(readSelectedCity);
  const [cityReady, setCityReady] = useState(!shouldAutoDetectOnMount);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [favorites, setFavorites] = useState(() => readFavorites());

  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  const initialLangRef = useRef(language);

  // Sync favorites for quick-switch bar
  useEffect(() => {
    function syncFavorites() {
      setFavorites(readFavorites());
    }
    window.addEventListener("favoritesChanged", syncFavorites);
    return () => window.removeEventListener("favoritesChanged", syncFavorites);
  }, []);

  // Auto-detect visitor's city on arrival when enabled:
  // 1) Fast parallel IP geolocation race
  // 2) Browser GPS precision refinement (if granted or user accepts prompt)
  useEffect(() => {
    if (!shouldAutoDetectOnMount) return;

    let cancelled = false;

    async function autoDetect() {
      const ipDetected = await detectVisitorCity(initialLangRef.current);
      if (!cancelled) {
        if (ipDetected) {
          setSelectedCity(ipDetected);
          writeSelectedCity(ipDetected, { dispatch: false });
        }
        setCityReady(true);
      }

      if (
        !cancelled &&
        navigator?.geolocation &&
        sessionStorage.getItem("gpsPrompted") !== "true"
      ) {
        sessionStorage.setItem("gpsPrompted", "true");
        try {
          const coords = await getBrowserPosition(9000);
          if (cancelled || sessionStorage.getItem("manualCityChosen") === "true") {
            return;
          }
          const precise = await reverseGeocode(
            coords.latitude,
            coords.longitude,
            initialLangRef.current,
          );
          if (!cancelled && precise) {
            setSelectedCity(precise);
            writeSelectedCity(precise, { dispatch: false });
          }
        } catch {
          // User denied or GPS unavailable; IP city remains active
        }
      }
    }

    autoDetect();

    return () => {
      cancelled = true;
    };
  }, [shouldAutoDetectOnMount]);

  // Re-localize dynamic/detected city name when UI language changes
  useEffect(() => {
    if (!selectedCity || selectedCity.names?.[language]) return;

    let cancelled = false;

    async function localizeCity() {
      const localized = await reverseGeocode(
        selectedCity.lat,
        selectedCity.lon,
        language,
      );
      if (!cancelled && localized?.name) {
        setSelectedCity((prev) => {
          if (!isSameCity(prev, selectedCity)) return prev;
          const updated = {
            ...prev,
            name: localized.name,
            country: localized.country || prev.country,
            countryCode: localized.countryCode || prev.countryCode,
            names: {
              ...(prev.names || {}),
              [language]: localized.name,
            },
          };
          writeSelectedCity(updated, { dispatch: false });
          return updated;
        });
      }
    }

    localizeCity();

    return () => {
      cancelled = true;
    };
  }, [language, selectedCity]);

  useEffect(() => {
    function handleCityChanged() {
      setSelectedCity(readSelectedCity());
      setCityReady(true);
    }

    window.addEventListener("cityChanged", handleCityChanged);
    return () => {
      window.removeEventListener("cityChanged", handleCityChanged);
    };
  }, []);

  useEffect(() => {
    if (!cityReady) return;

    let cancelled = false;

    async function loadWeather() {
      setLoading(true);
      setError(false);

      try {
        const data = await getWeather(selectedCity.lat, selectedCity.lon);
        if (!cancelled) {
          setWeather(data);
        }
      } catch (err) {
        console.error("Weather API Error:", err);
        if (!cancelled) {
          setWeather(null);
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadWeather();

    return () => {
      cancelled = true;
    };
  }, [cityReady, selectedCity.lat, selectedCity.lon, retryToken]);

  const displayCityName = getLocalizedCityName(selectedCity, language);

  // Dynamic SEO metadata per city
  const hasCurrentWeather = Boolean(weather?.current && displayCityName);
  const seoTemp = hasCurrentWeather
    ? formatTemp(weather.current.temperature_2m, true)
    : "";
  const seoCondition = hasCurrentWeather
    ? t(
        getWeatherTextKey(
          weather.current.weather_code,
          weather.current.time || "",
          weather.current.is_day ?? null,
        ),
      )
    : "";

  useDocumentMeta({
    title: hasCurrentWeather
      ? t("seoCityTitle", {
          city: displayCityName,
          temp: seoTemp,
          condition: seoCondition,
        })
      : t("seoDefaultTitle"),
    description: hasCurrentWeather
      ? t("seoCityDesc", {
          city: displayCityName,
          temp: seoTemp,
          condition: seoCondition,
        })
      : t("seoDefaultDesc"),
    path: "/",
  });

  const handleSelectCity = useCallback((city) => {
    if (!city) return;
    sessionStorage.setItem("manualCityChosen", "true");
    const cleanCity = { ...city, isDetected: false };
    setSelectedCity(cleanCity);
    writeSelectedCity(cleanCity, { dispatch: false });
    setCityReady(true);
  }, []);

  const handleDetectLocation = useCallback(async () => {
    setDetectingLocation(true);
    const detected = await detectBrowserGPSCity(language);
    setDetectingLocation(false);

    if (detected) {
      sessionStorage.removeItem("manualCityChosen");
      setSelectedCity(detected);
      writeSelectedCity(detected, { dispatch: false });
      setCityReady(true);
    }
  }, [language]);

  const quickCities = useMemo(() => {
    if (favorites.length > 0) {
      return favorites.slice(0, 7);
    }
    return popularWorldCities.slice(0, 7);
  }, [favorites]);

  if (!cityReady || loading) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="min-h-[60vh] flex items-center justify-center">
          <div
            role="status"
            aria-live="polite"
            className="
              w-full
              max-w-sm
              bg-white
              dark:bg-zinc-900
              border
              border-zinc-200/80
              dark:border-zinc-800
              rounded-xl
              p-6
              text-center
            "
          >
            <div
              className="
                mx-auto
                w-9
                h-9
                rounded-full
                border-2
                border-zinc-200
                dark:border-zinc-800
                border-t-sky-600
                dark:border-t-sky-400
                animate-spin
              "
            />
            <p className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {!cityReady ? t("loadingLocationTitle") : t("loadingWeatherTitle")}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {t("loadingSubtitle")}
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !weather) {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div
          className="
            max-w-sm
            mx-auto
            bg-white
            dark:bg-zinc-900
            rounded-xl
            border
            border-zinc-200
            dark:border-zinc-800
            p-6
            text-center
          "
        >
          <div
            className="
              mx-auto
              w-10
              h-10
              rounded-lg
              bg-red-50
              dark:bg-red-500/10
              border
              border-red-200/70
              dark:border-red-500/20
              flex
              items-center
              justify-center
              text-red-600
              dark:text-red-400
            "
          >
            <Icon icon="solar:danger-circle-linear" className="text-xl" />
          </div>

          <h2 className="mt-4 text-base font-semibold text-zinc-900 dark:text-white">
            {t("weatherErrorTitle")}
          </h2>

          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400 leading-6">
            {t("weatherErrorDesc")}
          </p>

          <button
            type="button"
            onClick={() => setRetryToken((prev) => prev + 1)}
            className="
              mt-5
              w-full
              h-10
              rounded-lg
              bg-zinc-900
              hover:bg-zinc-800
              dark:bg-zinc-100
              dark:hover:bg-zinc-200
              text-white
              dark:text-zinc-900
              text-sm
              font-medium
              transition-colors
            "
          >
            {t("retry")}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-4">
      <SearchCity
        onSelect={handleSelectCity}
        onDetectLocation={handleDetectLocation}
        detectingLocation={detectingLocation}
      />

      {/* Quick Cities Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {quickCities.map((city) => {
          const active = isSameCity(city, selectedCity);
          return (
            <button
              key={getCityKey(city)}
              type="button"
              onClick={() => handleSelectCity(city)}
              className={`
                shrink-0
                h-7
                px-2.5
                rounded-md
                border
                text-xs
                font-medium
                transition-colors
                ${
                  active
                    ? "bg-zinc-900 dark:bg-zinc-100 border-zinc-900 dark:border-zinc-100 text-white dark:text-zinc-900"
                    : "bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700"
                }
              `}
            >
              {getLocalizedCityName(city, language)}
            </button>
          );
        })}
      </div>

      {/* Primary Observation + Atmospheric Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6 flex [&>section]:w-full">
          <HeroWeather cityInfo={selectedCity} weather={weather} />
        </div>

        <div className="lg:col-span-6 flex [&>section]:w-full">
          <WeatherStats weather={weather} />
        </div>
      </div>

      {/* Solar Cycle & Air Quality */}
      <TodaySummary weather={weather} />

      {/* 24-Hour Trend & Strip */}
      <HourlyForecast city={displayCityName} weather={weather} />

      {/* 10-Day Forecast */}
      <TenDaysForecast city={displayCityName} weather={weather} />

      {/* Interactive Live Radar Map */}
      <WeatherRadarMap
        cityInfo={{ ...selectedCity, name: displayCityName }}
      />
    </main>
  );
}

export default Home;
