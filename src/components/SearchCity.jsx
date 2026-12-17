import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { presetCities } from "../data/worldCities";
import { searchGlobalCities } from "../services/weatherApi";
import { useLanguage } from "../context/useLanguage";
import {
  formatCoord,
  getCityKey,
  getLocalizedCityName,
  getLocalizedCountryName,
  isSameCity,
  readFavorites,
  writeFavorites,
} from "../utils/weatherFormatters";

function SearchCity({ onSelect, onDetectLocation, detectingLocation = false }) {
  const { language, t } = useLanguage();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [remoteResults, setRemoteResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [favorites, setFavorites] = useState(() => readFavorites());

  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    function syncFavorites() {
      setFavorites(readFavorites());
    }

    window.addEventListener("favoritesChanged", syncFavorites);
    return () => {
      window.removeEventListener("favoritesChanged", syncFavorites);
    };
  }, []);

  const localMatches = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return [];
    return presetCities
      .filter((city) => {
        const localizedCity = getLocalizedCityName(city, language).toLowerCase();
        const localizedCountry = getLocalizedCountryName(city, language).toLowerCase();
        const anyName = Object.values(city.names || {}).some((n) =>
          n.toLowerCase().includes(value),
        );
        return (
          city.name.toLowerCase().includes(value) ||
          localizedCity.includes(value) ||
          localizedCountry.includes(value) ||
          city.country?.toLowerCase().includes(value) ||
          anyName
        );
      })
      .slice(0, 5);
  }, [search, language]);

  useEffect(() => {
    const query = search.trim();
    if (!query || query.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchGlobalCities(
          query,
          language,
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setRemoteResults(results);
        }
      } catch {
        if (!controller.signal.aborted) {
          setRemoteResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, language]);

  const combinedResults = useMemo(() => {
    const trimmed = search.trim();
    if (!trimmed) return [];

    const remote = trimmed.length >= 2 ? remoteResults : [];
    const merged = [...remote];

    for (const local of localMatches) {
      const alreadyPresent = merged.some(
        (item) =>
          Math.abs(item.lat - local.lat) < 0.1 &&
          Math.abs(item.lon - local.lon) < 0.1,
      );
      if (!alreadyPresent) {
        merged.push(local);
      }
    }

    return merged.slice(0, 10);
  }, [search, remoteResults, localMatches]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }

      if (
        event.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function selectCity(city) {
    if (!city) return;
    onSelect?.(city);
    setSearch("");
    setRemoteResults([]);
    setOpen(false);
  }

  function toggleFavorite(city) {
    if (!city) return;

    const exists = favorites.some((item) => isSameCity(item, city));
    const updatedFavorites = exists
      ? favorites.filter((item) => !isSameCity(item, city))
      : [...favorites, city];

    setFavorites(updatedFavorites);
    writeFavorites(updatedFavorites);
  }

  function clearSearch() {
    setSearch("");
    setRemoteResults([]);
    setOpen(false);
    inputRef.current?.focus();
  }

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="flex items-center gap-2">
        {/* Search Bar */}
        <div
          className="
            flex-1
            min-w-0
            h-10
            px-3
            rounded-lg
            bg-white
            dark:bg-zinc-900
            border
            border-zinc-200
            dark:border-zinc-800
            flex
            items-center
            gap-2.5
            transition-colors
            duration-150
            focus-within:border-sky-500
            dark:focus-within:border-sky-400
          "
        >
          <Icon
            icon="solar:magnifer-linear"
            className="shrink-0 text-base text-zinc-400 dark:text-zinc-500"
          />

          <input
            ref={inputRef}
            value={search}
            onFocus={() => {
              if (search.trim()) {
                setOpen(true);
              }
            }}
            onChange={(event) => {
              const val = event.target.value;
              setSearch(val);
              if (!val.trim()) {
                setRemoteResults([]);
              }
              setOpen(Boolean(val.trim()));
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && combinedResults.length > 0) {
                selectCity(combinedResults[0]);
              }

              if (event.key === "Escape") {
                setSearch("");
                setRemoteResults([]);
                setOpen(false);
              }
            }}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchAria")}
            className="
              flex-1
              min-w-0
              bg-transparent
              border-none
              outline-none
              focus:outline-none
              focus-visible:outline-none
              text-sm
              text-zinc-900
              dark:text-zinc-100
              placeholder:text-zinc-400
              dark:placeholder:text-zinc-500
            "
          />

          {search ? (
            <button
              type="button"
              onClick={clearSearch}
              aria-label={t("clearSearchAria")}
              className="
                shrink-0
                w-6
                h-6
                rounded-md
                flex
                items-center
                justify-center
                text-zinc-400
                hover:text-zinc-700
                dark:hover:text-zinc-200
                hover:bg-zinc-100
                dark:hover:bg-zinc-800
                transition-colors
              "
            >
              <Icon icon="solar:close-circle-linear" className="text-base" />
            </button>
          ) : (
            <kbd
              className="
                hidden
                sm:inline-flex
                items-center
                justify-center
                h-5
                px-1.5
                text-[11px]
                font-mono
                text-zinc-400
                dark:text-zinc-500
                bg-zinc-100
                dark:bg-zinc-800
                border
                border-zinc-200
                dark:border-zinc-700
                rounded
              "
            >
              /
            </kbd>
          )}
        </div>

        {/* Detect Current Location Button */}
        {onDetectLocation && (
          <button
            type="button"
            onClick={onDetectLocation}
            disabled={detectingLocation}
            aria-label={t("detectLocation")}
            title={t("detectLocation")}
            className="
              h-10
              px-3
              rounded-lg
              border
              border-zinc-200
              dark:border-zinc-800
              bg-white
              dark:bg-zinc-900
              hover:bg-zinc-50
              dark:hover:bg-zinc-800
              text-zinc-700
              dark:text-zinc-300
              text-xs
              font-medium
              flex
              items-center
              gap-1.5
              shrink-0
              transition-colors
              disabled:opacity-60
            "
          >
            <Icon
              icon="solar:map-point-linear"
              className={`text-base text-sky-600 dark:text-sky-400 ${
                detectingLocation ? "animate-pulse" : ""
              }`}
            />
            <span className="hidden sm:inline">
              {detectingLocation
                ? t("detectingLocation")
                : t("detectLocation")}
            </span>
          </button>
        )}
      </div>

      {open && search.trim() && (
        <div
          className="
            absolute
            top-[calc(100%+6px)]
            start-0
            w-full
            bg-white
            dark:bg-zinc-900
            rounded-xl
            border
            border-zinc-200
            dark:border-zinc-800
            shadow-lg
            max-h-80
            overflow-y-auto
            z-50
            p-1.5
          "
        >
          {searching && combinedResults.length === 0 ? (
            <div className="py-5 px-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
              {t("searchingCities")}
            </div>
          ) : combinedResults.length > 0 ? (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {combinedResults.map((city) => {
                const favorite = favorites.some((item) =>
                  isSameCity(item, city),
                );
                const displayName = getLocalizedCityName(city, language);
                const displayCountry = getLocalizedCountryName(city, language);
                const subtitle = [city.admin1, displayCountry]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <div
                    key={getCityKey(city)}
                    className="
                      flex
                      items-center
                      justify-between
                      gap-2
                      px-2
                      py-1
                      rounded-lg
                      hover:bg-zinc-50
                      dark:hover:bg-zinc-800/60
                      transition-colors
                    "
                  >
                    <button
                      type="button"
                      onClick={() => selectCity(city)}
                      className="
                        flex-1
                        min-w-0
                        px-2
                        py-2
                        text-start
                        flex
                        items-center
                        justify-between
                        gap-3
                      "
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                          {displayName}
                        </p>
                        {subtitle && (
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                            {subtitle}
                          </p>
                        )}
                      </div>

                      <span
                        dir="ltr"
                        className="text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500 shrink-0 hidden sm:inline"
                      >
                        {formatCoord(city.lat, city.lon)}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(city)}
                      aria-label={
                        favorite
                          ? t("removeFavoriteAria", { city: displayName })
                          : t("addFavoriteAria", { city: displayName })
                      }
                      className="
                        shrink-0
                        w-8
                        h-8
                        rounded-md
                        flex
                        items-center
                        justify-center
                        hover:bg-zinc-100
                        dark:hover:bg-zinc-700/70
                        transition-colors
                      "
                    >
                      <Icon
                        icon={
                          favorite ? "solar:star-bold" : "solar:star-linear"
                        }
                        className={`
                          text-base
                          ${
                            favorite
                              ? "text-amber-500"
                              : "text-zinc-400 dark:text-zinc-500"
                          }
                        `}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-6 px-4 text-center">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {t("noCityFound")}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchCity;
