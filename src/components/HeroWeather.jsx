import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { useLanguage } from "../context/useLanguage";
import { useUnits } from "../context/useUnits";
import {
  formatCoord,
  getCurrentTimeFormatted,
  getLocalizedCityName,
  getLocalizedCountryName,
  getWeatherIcon,
  getWeatherIconTone,
  getWeatherTextKey,
  isSameCity,
  readFavorites,
  writeFavorites,
} from "../utils/weatherFormatters";

function HeroWeather({ cityInfo, weather }) {
  const { language, locale, t } = useLanguage();
  const { formatTemp, formatPrecip } = useUnits();
  const [favorites, setFavorites] = useState(() => readFavorites());

  useEffect(() => {
    function syncFavorites() {
      setFavorites(readFavorites());
    }

    window.addEventListener("favoritesChanged", syncFavorites);
    return () => {
      window.removeEventListener("favoritesChanged", syncFavorites);
    };
  }, []);

  if (!weather?.current || !cityInfo) {
    return null;
  }

  const temperature = formatTemp(weather.current.temperature_2m);
  const todayMax = formatTemp(weather.daily?.temperature_2m_max?.[0]);
  const todayMin = formatTemp(weather.daily?.temperature_2m_min?.[0]);

  const weatherCode = weather.current.weather_code;
  const currentTime = weather.current.time || "";
  const isDay = weather.current.is_day ?? null;

  const condition = t(getWeatherTextKey(weatherCode, currentTime, isDay));
  const icon = getWeatherIcon(weatherCode, currentTime, isDay);
  const iconTone = getWeatherIconTone(weatherCode, currentTime, isDay);

  const isFavorite = favorites.some((item) => isSameCity(item, cityInfo));
  const localTime = getCurrentTimeFormatted(weather.timezone || "UTC", locale);
  const displayCity = getLocalizedCityName(cityInfo, language);
  const displayCountry = getLocalizedCountryName(cityInfo, language);

  const precipProb = weather.daily?.precipitation_probability_max?.[0];
  const currentPrecip = weather.current.precipitation;
  const cloudCover = weather.current.cloud_cover;

  function toggleFavorite() {
    const updated = isFavorite
      ? favorites.filter((item) => !isSameCity(item, cityInfo))
      : [...favorites, cityInfo];

    setFavorites(updated);
    writeFavorites(updated);
  }

  return (
    <section
      className="
        bg-white
        dark:bg-zinc-900
        border
        border-zinc-200/80
        dark:border-zinc-800
        rounded-xl
        p-5
        sm:p-6
        flex
        flex-col
        justify-between
        gap-6
      "
    >
      {/* Top Location Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1
              className="
                text-xl
                sm:text-2xl
                font-semibold
                tracking-tight
                text-zinc-950
                dark:text-white
              "
            >
              {displayCity}
            </h1>

            {displayCountry && (
              <span
                className="
                  text-xs
                  font-medium
                  px-2
                  py-0.5
                  rounded-md
                  bg-zinc-100
                  dark:bg-zinc-800
                  text-zinc-600
                  dark:text-zinc-400
                "
              >
                {displayCountry}
              </span>
            )}

            {cityInfo.isDetected && (
              <span
                className="
                  text-[11px]
                  font-medium
                  px-2
                  py-0.5
                  rounded-md
                  bg-sky-50
                  dark:bg-sky-500/10
                  text-sky-700
                  dark:text-sky-300
                "
              >
                {t("detectedBadge")}
              </span>
            )}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            {localTime && (
              <span className="tabular-nums">
                {t("localTime")} {localTime}
              </span>
            )}

            <span aria-hidden="true">·</span>

            <span dir="ltr" className="tabular-nums">
              {formatCoord(cityInfo.lat, cityInfo.lon)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleFavorite}
          aria-label={
            isFavorite
              ? t("removeFavoriteAria", { city: displayCity })
              : t("addFavoriteAria", { city: displayCity })
          }
          title={isFavorite ? t("savedCity") : t("saveCity")}
          className="
            h-8
            px-2.5
            rounded-lg
            border
            border-zinc-200
            dark:border-zinc-800
            bg-zinc-50
            dark:bg-zinc-950/60
            hover:bg-zinc-100
            dark:hover:bg-zinc-800
            flex
            items-center
            gap-1.5
            text-xs
            font-medium
            text-zinc-700
            dark:text-zinc-300
            shrink-0
            transition-colors
            duration-150
          "
        >
          <Icon
            icon={isFavorite ? "solar:star-bold" : "solar:star-linear"}
            className={`text-sm ${isFavorite ? "text-amber-500" : "text-zinc-400"}`}
          />
          <span className="hidden sm:inline">
            {isFavorite ? t("savedCity") : t("saveCity")}
          </span>
        </button>
      </div>

      {/* Main Observation */}
      <div className="flex items-end justify-between gap-6 pt-1">
        <div>
          <span
            dir="ltr"
            className="
              text-6xl
              sm:text-7xl
              font-light
              leading-none
              tracking-tight
              tabular-nums
              text-zinc-950
              dark:text-white
            "
          >
            {temperature}
          </span>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-base font-medium text-zinc-800 dark:text-zinc-200">
              {condition}
            </span>

            <span
              className="text-zinc-300 dark:text-zinc-700"
              aria-hidden="true"
            >
              |
            </span>

            <span className="text-xs sm:text-sm tabular-nums text-zinc-500 dark:text-zinc-400">
              {t("high")}{" "}
              <span
                dir="ltr"
                className="font-medium text-zinc-800 dark:text-zinc-200"
              >
                {todayMax}
              </span>
              <span className="mx-1.5">·</span>
              {t("low")}{" "}
              <span
                dir="ltr"
                className="font-medium text-zinc-800 dark:text-zinc-200"
              >
                {todayMin}
              </span>
            </span>
          </div>
        </div>

        <div className="shrink-0 flex items-center justify-center pb-1">
          <Icon icon={icon} className={`text-6xl sm:text-7xl ${iconTone}`} />
        </div>
      </div>

      {/* Compact Secondary Telemetry Footer */}
      <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
        {precipProb != null && (
          <span className="flex items-center gap-1.5 tabular-nums">
            <Icon icon="solar:cloud-rain-linear" className="text-sm text-sky-600 dark:text-sky-400" />
            <span>{t("precipChance")}:</span>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              {Math.round(precipProb)}%
            </span>
          </span>
        )}

        {currentPrecip != null && currentPrecip > 0 && (
          <span className="flex items-center gap-1.5 tabular-nums">
            <span>{t("precipitation")}:</span>
            <span dir="ltr" className="font-medium text-zinc-800 dark:text-zinc-200">
              {formatPrecip(currentPrecip)}
            </span>
          </span>
        )}

        {cloudCover != null && (
          <span className="flex items-center gap-1.5 tabular-nums">
            <Icon icon="solar:cloud-linear" className="text-sm text-zinc-400" />
            <span>{t("cloudCover")}:</span>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              {Math.round(cloudCover)}%
            </span>
          </span>
        )}
      </div>
    </section>
  );
}

export default HeroWeather;
