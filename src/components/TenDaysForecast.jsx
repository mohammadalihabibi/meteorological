import { useCallback, useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Icon } from "@iconify/react";
import ForecastDay from "./ForecastDay";
import { useLanguage } from "../context/useLanguage";
import { useUnits } from "../context/useUnits";
import {
  getWeatherIcon,
  getWeatherIconTone,
  getWeatherTextKey,
} from "../utils/weatherFormatters";

function formatDayLabel(index, date, locale, todayLabel) {
  if (index === 0) {
    return todayLabel;
  }

  try {
    return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(
      new Date(`${date}T12:00:00`),
    );
  } catch {
    return date;
  }
}

function TenDaysForecast({ city, weather }) {
  const { locale, t } = useLanguage();
  const { convertTemp, formatTemp, formatWind } = useUnits();
  const [selectedDay, setSelectedDay] = useState(null);
  const [showForecast, setShowForecast] = useState(true);

  const forecast = useMemo(() => {
    if (!weather?.daily?.time || !weather?.hourly?.time) {
      return [];
    }

    return weather.daily.time.map((date, index) => {
      const dailyCode = weather.daily.weather_code?.[index] ?? 0;

      const hourly = weather.hourly.time
        .map((time, hourIndex) => {
          if (!time.startsWith(date)) {
            return null;
          }

          const code = weather.hourly.weather_code?.[hourIndex] ?? 0;

          return {
            id: `${date}-${hourIndex}`,
            time: time.slice(11, 16),
            temp: formatTemp(weather.hourly.temperature_2m?.[hourIndex]),
            code,
            icon: getWeatherIcon(code, time),
            iconTone: getWeatherIconTone(code, time),
            condition: t(getWeatherTextKey(code, time)),
          };
        })
        .filter(Boolean);

      const minRaw = weather.daily.temperature_2m_min?.[index];
      const maxRaw = weather.daily.temperature_2m_max?.[index];

      return {
        date,
        day: formatDayLabel(index, date, locale, t("today")),
        icon: getWeatherIcon(dailyCode, `${date}T12:00`),
        iconTone: getWeatherIconTone(dailyCode, `${date}T12:00`),
        precipProb: Math.round(
          weather.daily.precipitation_probability_max?.[index] ?? 0,
        ),
        minVal: convertTemp(minRaw),
        maxVal: convertTemp(maxRaw),
        min: formatTemp(minRaw),
        max: formatTemp(maxRaw),
        description: t(getWeatherTextKey(dailyCode, `${date}T12:00`)),
        humidity:
          weather.daily.relative_humidity_2m_max?.[index] != null
            ? `${Math.round(weather.daily.relative_humidity_2m_max[index])}%`
            : "—",
        wind: formatWind(weather.daily.wind_speed_10m_max?.[index]),
        feels: formatTemp(weather.daily.apparent_temperature_max?.[index]),
        sunrise: weather.daily.sunrise?.[index]
          ? weather.daily.sunrise[index].slice(11, 16)
          : "—",
        sunset: weather.daily.sunset?.[index]
          ? weather.daily.sunset[index].slice(11, 16)
          : "—",
        uvMax:
          weather.daily.uv_index_max?.[index] != null
            ? (Math.round(weather.daily.uv_index_max[index] * 10) / 10).toString()
            : "—",
        hourly,
      };
    });
  }, [weather, locale, convertTemp, formatTemp, formatWind, t]);

  const { rangeMin, rangeMax } = useMemo(() => {
    const mins = forecast
      .map((item) => item.minVal)
      .filter((v) => v != null);
    const maxs = forecast
      .map((item) => item.maxVal)
      .filter((v) => v != null);

    if (mins.length === 0 || maxs.length === 0) {
      return { rangeMin: 0, rangeMax: 0 };
    }

    return {
      rangeMin: Math.min(...mins),
      rangeMax: Math.max(...maxs),
    };
  }, [forecast]);

  if (forecast.length === 0) {
    return null;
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
        overflow-hidden
      "
    >
      {/* Section Header */}
      <button
        type="button"
        onClick={() => setShowForecast((prev) => !prev)}
        aria-expanded={showForecast}
        className="
          w-full
          px-4
          sm:px-5
          py-3.5
          flex
          items-center
          justify-between
          gap-4
          text-start
          hover:bg-zinc-50/70
          dark:hover:bg-zinc-800/30
          transition-colors
        "
      >
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t("tenDaysTitle")}
          </h2>
          {city && (
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              · {city}
            </span>
          )}
        </div>

        <span className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span>{showForecast ? t("collapse") : t("expand")}</span>
          <Icon
            icon="solar:alt-arrow-down-linear"
            className={`text-sm transition-transform duration-200 ${
              showForecast ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {showForecast && (
        <div className="border-t border-zinc-100 dark:border-zinc-800/80 divide-y divide-zinc-100 dark:divide-zinc-800/80">
          {forecast.map((item, index) => (
            <DayWeather
              key={`${item.date}-${index}`}
              item={item}
              index={index}
              rangeMin={rangeMin}
              rangeMax={rangeMax}
              selectedDay={selectedDay}
              setSelectedDay={setSelectedDay}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function DayWeather({
  item,
  index,
  rangeMin,
  rangeMax,
  selectedDay,
  setSelectedDay,
}) {
  const { t } = useLanguage();
  const open = selectedDay === index;

  return (
    <div>
      <button
        type="button"
        onClick={() => setSelectedDay(open ? null : index)}
        aria-expanded={open}
        className="w-full text-start block"
      >
        <ForecastDay
          day={item.day}
          icon={item.icon}
          iconTone={item.iconTone}
          description={item.description}
          precipProb={item.precipProb}
          min={item.min}
          max={item.max}
          minVal={item.minVal}
          maxVal={item.maxVal}
          rangeMin={rangeMin}
          rangeMax={rangeMax}
          open={open}
        />
      </button>

      {open && (
        <div
          className="
            border-t
            border-zinc-100
            dark:border-zinc-800
            bg-zinc-50/70
            dark:bg-zinc-950/40
            px-4
            sm:px-5
            py-4
            space-y-4
          "
        >
          {/* Daily Metrics Strip */}
          <div
            className="
              grid
              grid-cols-2
              sm:grid-cols-6
              gap-px
              bg-zinc-200/70
              dark:bg-zinc-800
              border
              border-zinc-200/70
              dark:border-zinc-800
              rounded-lg
              overflow-hidden
            "
          >
            <MetricCell label={t("feelsLike")} value={item.feels} ltr />
            <MetricCell label={t("humidity")} value={item.humidity} ltr />
            <MetricCell label={t("maxWind")} value={item.wind} ltr />
            <MetricCell label={t("uvIndex")} value={item.uvMax} ltr />
            <MetricCell label={t("sunrise")} value={item.sunrise} ltr />
            <MetricCell label={t("sunset")} value={item.sunset} ltr />
          </div>

          <DayHourlyForecast day={item.day} hourly={item.hourly} />
        </div>
      )}
    </div>
  );
}

function MetricCell({ label, value, ltr = false }) {
  return (
    <div className="bg-white dark:bg-zinc-900 px-3 py-2.5">
      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{label}</p>
      <p
        dir={ltr ? "ltr" : undefined}
        className="mt-0.5 text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 text-start"
      >
        {value}
      </p>
    </div>
  );
}

function DayHourlyForecast({ day, hourly }) {
  const { dir, t } = useLanguage();

  const [emblaRef, emblaApi] = useEmblaCarousel({
    direction: dir,
    align: "start",
    containScroll: "trimSnaps",
    slidesToScroll: 2,
  });

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit({ direction: dir });
  }, [emblaApi, dir]);

  useEffect(() => {
    if (!emblaApi) return;

    const rafId = requestAnimationFrame(onSelect);

    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);

    return () => {
      cancelAnimationFrame(rafId);
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  if (!hourly || hourly.length === 0) {
    return null;
  }

  return (
    <div className="border border-zinc-200/80 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 overflow-hidden">
      <div className="px-3.5 py-2.5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
        <h4 className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
          {t("hourlyDetailsFor", { day })}
        </h4>

        <div className="hidden sm:flex items-center gap-1">
          <button
            type="button"
            onClick={scrollPrev}
            disabled={!canPrev}
            aria-label={t("prevHoursAria")}
            className="
              w-6
              h-6
              rounded
              border
              border-zinc-200
              dark:border-zinc-800
              flex
              items-center
              justify-center
              text-zinc-500
              hover:bg-zinc-50
              dark:hover:bg-zinc-800
              disabled:opacity-35
              transition-colors
            "
          >
            <Icon
              icon={
                dir === "rtl"
                  ? "solar:alt-arrow-right-linear"
                  : "solar:alt-arrow-left-linear"
              }
              className="text-xs"
            />
          </button>

          <button
            type="button"
            onClick={scrollNext}
            disabled={!canNext}
            aria-label={t("nextHoursAria")}
            className="
              w-6
              h-6
              rounded
              border
              border-zinc-200
              dark:border-zinc-800
              flex
              items-center
              justify-center
              text-zinc-500
              hover:bg-zinc-50
              dark:hover:bg-zinc-800
              disabled:opacity-35
              transition-colors
            "
          >
            <Icon
              icon={
                dir === "rtl"
                  ? "solar:alt-arrow-left-linear"
                  : "solar:alt-arrow-right-linear"
              }
              className="text-xs"
            />
          </button>
        </div>
      </div>

      <div
        ref={emblaRef}
        className="overflow-hidden cursor-grab active:cursor-grabbing"
      >
        <div className="flex">
          {hourly.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              className="
                flex-[0_0_25%]
                sm:flex-[0_0_16.666%]
                md:flex-[0_0_12.5%]
                py-3
                px-2
                border-e
                border-zinc-100
                dark:border-zinc-800
                last:border-e-0
                flex
                flex-col
                items-center
                gap-2
                text-center
                select-none
              "
            >
              <span className="text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                {item.time}
              </span>

              <Icon
                icon={item.icon}
                className={`text-lg ${item.iconTone}`}
              />

              <span
                dir="ltr"
                className="text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100"
              >
                {item.temp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TenDaysForecast;
