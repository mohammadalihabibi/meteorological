import { useMemo, useState } from "react";
import { useTheme } from "../context/useTheme";
import { useLanguage } from "../context/useLanguage";
import { useUnits } from "../context/useUnits";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import CustomSelect from "../components/CustomSelect";
import { DEFAULT_FALLBACK_CITY, presetCities } from "../data/worldCities";
import {
  getCityKey,
  getLocalizedCityName,
  getLocalizedCountryName,
  isAutoLocationEnabled,
  readSelectedCity,
  setAutoLocationEnabled,
  writeSelectedCity,
} from "../utils/weatherFormatters";

function Settings() {
  const { darkMode, toggleTheme, setDarkMode } = useTheme();
  const { language, languages, setLanguage, t } = useLanguage();
  const { unit, setUnit } = useUnits();

  const [autoLocation, setAutoLocation] = useState(isAutoLocationEnabled);
  const [defaultCity, setDefaultCity] = useState(readSelectedCity);

  useDocumentMeta({
    title: `${t("settingsTitle")} | ${t("brandName")}`,
    description: t("settingsSubtitle"),
    path: "/settings",
  });

  const cityOptions = useMemo(() => {
    const list = [...presetCities];
    if (
      defaultCity &&
      !list.some((item) => getCityKey(item) === getCityKey(defaultCity))
    ) {
      list.unshift(defaultCity);
    }

    return list.map((city) => {
      const cityName = getLocalizedCityName(city, language);
      const countryName = getLocalizedCountryName(city, language);
      return {
        value: getCityKey(city),
        label: countryName ? `${cityName} (${countryName})` : cityName,
        city,
      };
    });
  }, [defaultCity, language]);

  const languageOptions = useMemo(
    () =>
      languages.map((lang) => ({
        value: lang.code,
        label: lang.label,
      })),
    [languages],
  );

  const unitOptions = useMemo(
    () => [
      { value: "metric", label: t("metricLabel") },
      { value: "imperial", label: t("imperialLabel") },
    ],
    [t],
  );

  function handleCityChange(selectedKey) {
    const match = cityOptions.find((opt) => opt.value === selectedKey);
    if (!match) return;

    const chosen = { ...match.city, isDetected: false };
    setDefaultCity(chosen);
    sessionStorage.setItem("manualCityChosen", "true");
    writeSelectedCity(chosen);
  }

  function handleAutoLocationToggle() {
    const next = !autoLocation;
    setAutoLocation(next);
    setAutoLocationEnabled(next);
    if (next) {
      sessionStorage.removeItem("manualCityChosen");
    }
  }

  function resetSettings() {
    setDarkMode(false);
    setLanguage("fa");
    setUnit("metric");
    setAutoLocation(true);
    setAutoLocationEnabled(true);
    sessionStorage.removeItem("manualCityChosen");
    setDefaultCity(DEFAULT_FALLBACK_CITY);

    localStorage.setItem("theme", "light");
    document.documentElement.classList.remove("dark");
    writeSelectedCity(DEFAULT_FALLBACK_CITY);
  }

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <header className="border-b border-zinc-200/80 dark:border-zinc-800 pb-5">
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          {t("settingsTitle")}
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {t("settingsSubtitle")}
        </p>
      </header>

      {/* General Preferences */}
      <section
        className="
          bg-white
          dark:bg-zinc-900
          border
          border-zinc-200/80
          dark:border-zinc-800
          rounded-xl
          divide-y
          divide-zinc-100
          dark:divide-zinc-800/80
        "
      >
        <SettingRow
          title={t("darkModeTitle")}
          description={darkMode ? t("darkModeOnDesc") : t("darkModeOffDesc")}
        >
          <ToggleButton
            active={darkMode}
            onClick={toggleTheme}
            label={darkMode ? t("toggleLightAria") : t("toggleDarkAria")}
          />
        </SettingRow>

        <SettingRow
          title={t("languageSettingTitle")}
          description={t("languageSettingDesc")}
        >
          <CustomSelect
            value={language}
            options={languageOptions}
            onChange={setLanguage}
          />
        </SettingRow>

        <SettingRow
          title={t("tempUnitTitle")}
          description={t("tempUnitDesc")}
        >
          <CustomSelect
            value={unit}
            options={unitOptions}
            onChange={setUnit}
          />
        </SettingRow>

        <SettingRow
          title={t("autoLocationTitle")}
          description={t("autoLocationDesc")}
        >
          <ToggleButton
            active={autoLocation}
            onClick={handleAutoLocationToggle}
            label={t("autoLocationTitle")}
          />
        </SettingRow>

        <SettingRow
          title={t("defaultCityTitle")}
          description={t("defaultCityDesc")}
        >
          <CustomSelect
            value={getCityKey(defaultCity)}
            options={cityOptions}
            onChange={handleCityChange}
          />
        </SettingRow>
      </section>

      {/* Reset Section */}
      <section
        className="
          bg-white
          dark:bg-zinc-900
          border
          border-zinc-200/80
          dark:border-zinc-800
          rounded-xl
          p-5
          flex
          flex-col
          sm:flex-row
          sm:items-center
          sm:justify-between
          gap-4
        "
      >
        <div>
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
            {t("resetTitle")}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            {t("resetDesc")}
          </p>
        </div>

        <button
          type="button"
          onClick={resetSettings}
          className="
            h-9
            px-4
            rounded-lg
            border
            border-red-200
            dark:border-red-900/60
            text-red-600
            dark:text-red-400
            hover:bg-red-50
            dark:hover:bg-red-950/50
            text-sm
            font-medium
            shrink-0
            transition-colors
          "
        >
          {t("resetBtn")}
        </button>
      </section>
    </main>
  );
}

function SettingRow({ title, description, children }) {
  return (
    <div
      className="
        p-5
        flex
        flex-col
        sm:flex-row
        sm:items-center
        sm:justify-between
        gap-4
      "
    >
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
          {title}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
          {description}
        </p>
      </div>

      <div className="shrink-0">{children}</div>
    </div>
  );
}

function ToggleButton({ active, onClick, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      onClick={onClick}
      aria-label={label}
      className={`
        w-11
        h-6
        rounded-full
        relative
        transition-colors
        duration-150
        ${
          active
            ? "bg-sky-600 dark:bg-sky-500"
            : "bg-zinc-200 dark:bg-zinc-700"
        }
      `}
    >
      <span
        className={`
          absolute
          top-0.5
          w-5
          h-5
          rounded-full
          bg-white
          shadow-xs
          transition-all
          duration-150
          ${active ? "start-[22px]" : "start-0.5"}
        `}
      />
    </button>
  );
}

export default Settings;
