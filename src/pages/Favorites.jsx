import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { Link, useNavigate } from "react-router-dom";

import { getWeather } from "../services/weatherApi";
import { useLanguage } from "../context/useLanguage";
import { useUnits } from "../context/useUnits";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  formatCoord,
  getCityKey,
  getLocalizedCityName,
  getLocalizedCountryName,
  getWeatherIcon,
  getWeatherIconTone,
  getWeatherTextKey,
  isSameCity,
  readFavorites,
  writeFavorites,
  writeSelectedCity,
} from "../utils/weatherFormatters";

function Favorites() {
  const { dir, language, t } = useLanguage();
  const { formatTemp } = useUnits();
  const [favorites, setFavorites] = useState(() => readFavorites());
  const [weatherData, setWeatherData] = useState({});
  const [loading, setLoading] = useState(() => readFavorites().length > 0);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const navigate = useNavigate();

  useDocumentMeta({
    title: `${t("favoritesTitle")} | ${t("brandName")}`,
    description: t("favoritesSubtitle"),
    path: "/favorites",
  });

  useEffect(() => {
    if (favorites.length === 0) {
      return;
    }

    let cancelled = false;

    async function loadFavoritesWeather() {
      setLoading(true);

      const results = {};

      await Promise.all(
        favorites.map(async (favorite) => {
          const key = getCityKey(favorite);
          try {
            const weather = await getWeather(favorite.lat, favorite.lon);
            if (!cancelled) {
              results[key] = weather;
            }
          } catch (error) {
            console.error(`Error loading weather for ${favorite.name}:`, error);
          }
        }),
      );

      if (!cancelled) {
        setWeatherData(results);
        setLoading(false);
      }
    }

    loadFavoritesWeather();

    return () => {
      cancelled = true;
    };
  }, [favorites]);

  useEffect(() => {
    if (!deleteTarget) return;

    function handleEscape(event) {
      if (event.key === "Escape") {
        setDeleteTarget(null);
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [deleteTarget]);

  function removeCity(targetCity) {
    const targetKey = getCityKey(targetCity);
    const updatedFavorites = favorites.filter(
      (item) => !isSameCity(item, targetCity),
    );
    setFavorites(updatedFavorites);
    writeFavorites(updatedFavorites);

    if (updatedFavorites.length === 0) {
      setLoading(false);
    }

    setWeatherData((previous) => {
      const updatedWeather = { ...previous };
      delete updatedWeather[targetKey];
      return updatedWeather;
    });
  }

  function openCity(cityObj) {
    sessionStorage.setItem("manualCityChosen", "true");
    writeSelectedCity({ ...cityObj, isDetected: false });
    navigate("/");
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <header className="flex items-end justify-between gap-4 border-b border-zinc-200/80 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            {t("favoritesTitle")}
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {t("favoritesSubtitle")}
          </p>
        </div>

        {favorites.length > 0 && (
          <span className="text-xs font-medium tabular-nums px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400">
            {t("cityCount", { count: favorites.length })}
          </span>
        )}
      </header>

      {/* Loading Indicator */}
      {loading && favorites.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="
            bg-white
            dark:bg-zinc-900
            rounded-xl
            border
            border-zinc-200/80
            dark:border-zinc-800
            py-12
            px-6
            text-center
          "
        >
          <div
            className="
              mx-auto
              w-8
              h-8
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
            {t("loadingFavoritesTitle")}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {t("loadingSubtitle")}
          </p>
        </div>
      )}

      {/* Empty State */}
      {!loading && favorites.length === 0 && (
        <section
          className="
            bg-white
            dark:bg-zinc-900
            rounded-xl
            border
            border-zinc-200/80
            dark:border-zinc-800
            py-14
            px-6
            text-center
          "
        >
          <div
            className="
              w-11
              h-11
              rounded-lg
              bg-zinc-100
              dark:bg-zinc-800
              border
              border-zinc-200/80
              dark:border-zinc-700
              flex
              items-center
              justify-center
              mx-auto
              mb-4
              text-zinc-500
              dark:text-zinc-400
            "
          >
            <Icon icon="solar:star-linear" className="text-xl" />
          </div>

          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            {t("emptyFavoritesTitle")}
          </h2>

          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
            {t("emptyFavoritesDesc")}
          </p>

          <Link
            to="/"
            className="
              inline-flex
              items-center
              gap-2
              mt-5
              h-9
              px-4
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
            <span>{t("backToOverview")}</span>
            <Icon
              icon={
                dir === "rtl"
                  ? "solar:arrow-left-linear"
                  : "solar:arrow-right-linear"
              }
              className="text-base"
            />
          </Link>
        </section>
      )}

      {/* Favorites Grid */}
      {!loading && favorites.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((favorite) => {
            const key = getCityKey(favorite);
            const cityWeather = weatherData[key];
            const current = cityWeather?.current;
            const daily = cityWeather?.daily;

            const temperature = formatTemp(current?.temperature_2m);

            const condition =
              current?.weather_code !== undefined
                ? t(
                    getWeatherTextKey(
                      current.weather_code,
                      current.time,
                      current.is_day ?? null,
                    ),
                  )
                : t("notAvailable");

            const icon =
              current?.weather_code !== undefined
                ? getWeatherIcon(
                    current.weather_code,
                    current.time,
                    current.is_day ?? null,
                  )
                : "solar:cloud-linear";

            const iconTone =
              current?.weather_code !== undefined
                ? getWeatherIconTone(
                    current.weather_code,
                    current.time,
                    current.is_day ?? null,
                  )
                : "text-zinc-400";

            const todayMax =
              daily?.temperature_2m_max?.[0] != null
                ? formatTemp(daily.temperature_2m_max[0])
                : null;
            const todayMin =
              daily?.temperature_2m_min?.[0] != null
                ? formatTemp(daily.temperature_2m_min[0])
                : null;

            const displayName = getLocalizedCityName(favorite, language);
            const displayCountry = getLocalizedCountryName(favorite, language);

            return (
              <article
                key={key}
                onClick={() => openCity(favorite)}
                className="
                  group
                  cursor-pointer
                  bg-white
                  dark:bg-zinc-900
                  rounded-xl
                  border
                  border-zinc-200/80
                  dark:border-zinc-800
                  p-5
                  flex
                  flex-col
                  justify-between
                  gap-5
                  hover:border-zinc-300
                  dark:hover:border-zinc-700
                  transition-colors
                  duration-150
                "
              >
                {/* Top: City & Delete */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-zinc-950 dark:text-white truncate">
                        {displayName}
                      </h2>
                      {displayCountry && (
                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                          {displayCountry}
                        </span>
                      )}
                    </div>
                    <p
                      dir="ltr"
                      className="mt-0.5 text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500 text-start"
                    >
                      {formatCoord(favorite.lat, favorite.lon)}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={t("deleteCityAria", { city: displayName })}
                    onClick={(event) => {
                      event.stopPropagation();
                      setDeleteTarget(favorite);
                    }}
                    className="
                      w-8
                      h-8
                      rounded-md
                      flex
                      items-center
                      justify-center
                      text-zinc-400
                      hover:text-red-600
                      dark:hover:text-red-400
                      hover:bg-red-50
                      dark:hover:bg-red-500/10
                      transition-colors
                      shrink-0
                    "
                  >
                    <Icon
                      icon="solar:trash-bin-trash-linear"
                      className="text-base"
                    />
                  </button>
                </div>

                {/* Middle: Temp & Weather Icon */}
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <span
                      dir="ltr"
                      className="
                        text-4xl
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

                    <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        {condition}
                      </span>
                      {todayMax && todayMin && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="tabular-nums">
                            {todayMin} / {todayMax}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <Icon icon={icon} className={`text-4xl ${iconTone}`} />
                </div>

                {/* Footer */}
                <div
                  className="
                    pt-3
                    border-t
                    border-zinc-100
                    dark:border-zinc-800/80
                    flex
                    items-center
                    justify-between
                    text-xs
                    font-medium
                    text-zinc-500
                    dark:text-zinc-400
                    group-hover:text-zinc-900
                    dark:group-hover:text-zinc-200
                    transition-colors
                  "
                >
                  <span>{t("viewDetails")}</span>
                  <Icon
                    icon={
                      dir === "rtl"
                        ? "solar:arrow-left-linear"
                        : "solar:arrow-right-linear"
                    }
                    className={`text-sm transition-transform ${
                      dir === "rtl"
                        ? "group-hover:-translate-x-0.5"
                        : "group-hover:translate-x-0.5"
                    }`}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            bg-black/40
            backdrop-blur-[2px]
            px-4
          "
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="
              w-full
              max-w-sm
              bg-white
              dark:bg-zinc-900
              rounded-xl
              border
              border-zinc-200
              dark:border-zinc-800
              shadow-xl
              p-5
            "
            onClick={(event) => event.stopPropagation()}
          >
            <h2
              id="delete-modal-title"
              className="text-base font-semibold text-zinc-950 dark:text-white"
            >
              {t("deleteCityTitle")}
            </h2>

            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 leading-6">
              {t("deleteCityDesc", {
                city: getLocalizedCityName(deleteTarget, language),
              })}
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="
                  h-9
                  px-4
                  rounded-lg
                  border
                  border-zinc-200
                  dark:border-zinc-700
                  bg-white
                  dark:bg-zinc-800
                  text-zinc-700
                  dark:text-zinc-200
                  text-sm
                  font-medium
                  hover:bg-zinc-50
                  dark:hover:bg-zinc-700
                  transition-colors
                "
              >
                {t("cancel")}
              </button>

              <button
                type="button"
                onClick={() => {
                  removeCity(deleteTarget);
                  setDeleteTarget(null);
                }}
                className="
                  h-9
                  px-4
                  rounded-lg
                  bg-red-600
                  hover:bg-red-700
                  text-white
                  text-sm
                  font-medium
                  transition-colors
                "
              >
                {t("confirmDelete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default Favorites;
