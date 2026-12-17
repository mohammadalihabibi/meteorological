import { useCallback, useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Icon } from "@iconify/react";
import { useLanguage } from "../context/useLanguage";
import { useUnits } from "../context/useUnits";
import {
  getCurrentDateInTimezone,
  getCurrentHourInTimezone,
  getWeatherIcon,
  getWeatherIconTone,
  getWeatherTextKey,
} from "../utils/weatherFormatters";

function Sparkline({ values, mode }) {
  if (!values || values.length < 2) return null;

  const width = 600;
  const height = 44;
  const padX = 6;
  const padY = 6;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  const points = values.map((v, i) => {
    const x = padX + (i / (values.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((v - min) / span) * (height - padY * 2);
    return { x, y };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(1)} ${height} Z`;

  const strokeClass =
    mode === "precip"
      ? "stroke-sky-500 dark:stroke-sky-400"
      : mode === "wind"
        ? "stroke-emerald-500 dark:stroke-emerald-400"
        : "stroke-amber-500 dark:stroke-amber-400";

  const fillClass =
    mode === "precip"
      ? "fill-sky-500/10 dark:fill-sky-400/10"
      : mode === "wind"
        ? "fill-emerald-500/10 dark:fill-emerald-400/10"
        : "fill-amber-500/10 dark:fill-amber-400/10";

  return (
    <div
      dir="ltr"
      className="px-4 sm:px-5 pt-3 pb-1 border-b border-zinc-100 dark:border-zinc-800/80"
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="w-full h-10 overflow-visible"
      >
        <path d={areaPath} className={fillClass} />
        <path
          d={linePath}
          fill="none"
          className={strokeClass}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function HourlyForecast({ city, weather }) {
  const { dir, t } = useLanguage();
  const { convertTemp, formatTemp, formatWind, formatPrecip } = useUnits();

  const [mode, setMode] = useState("temp"); // "temp" | "precip" | "wind"

  const [emblaRef, emblaApi] = useEmblaCarousel({
    direction: dir,
    align: "start",
    containScroll: "trimSnaps",
    slidesToScroll: 2,
  });

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const timeZone = weather?.timezone || "UTC";
  const currentHour = getCurrentHourInTimezone(timeZone);
  const currentDate = getCurrentDateInTimezone(timeZone);

  const hourlyData = useMemo(() => {
    if (
      !weather?.hourly?.time ||
      !weather?.hourly?.temperature_2m ||
      !weather?.hourly?.weather_code
    ) {
      return [];
    }

    const times = weather.hourly.time;

    let currentIndex = times.findIndex((time) => {
      const date = time.slice(0, 10);
      const hour = Number(time.slice(11, 13));
      return date === currentDate && hour === currentHour;
    });

    if (currentIndex === -1) {
      currentIndex = times.findIndex((time) => {
        const date = time.slice(0, 10);
        const hour = Number(time.slice(11, 13));
        return date === currentDate && hour >= currentHour;
      });
    }

    if (currentIndex === -1) {
      currentIndex = 0;
    }

    return times.slice(currentIndex, currentIndex + 24).map((time, index) => {
      const realIndex = currentIndex + index;
      const code = weather.hourly.weather_code[realIndex];
      const hour = Number(time.slice(11, 13));
      const isCurrentHour =
        time.slice(0, 10) === currentDate && hour === currentHour;

      const rawTemp = weather.hourly.temperature_2m[realIndex];
      const precipProb = weather.hourly.precipitation_probability?.[realIndex] ?? 0;
      const precipAmount = weather.hourly.precipitation?.[realIndex] ?? 0;
      const windSpeed = weather.hourly.wind_speed_10m?.[realIndex] ?? 0;

      return {
        time: time.slice(11, 16),
        tempNumeric: convertTemp(rawTemp) ?? 0,
        temp: formatTemp(rawTemp),
        precipProb: Math.round(precipProb),
        precipAmount,
        windNumeric: Math.round(windSpeed),
        wind: formatWind(windSpeed),
        code,
        icon: getWeatherIcon(code, time),
        iconTone: getWeatherIconTone(code, time),
        condition: t(getWeatherTextKey(code, time)),
        isCurrentHour,
      };
    });
  }, [weather, currentDate, currentHour, convertTemp, formatTemp, formatWind, t]);

  const sparkValues = useMemo(() => {
    if (mode === "precip") return hourlyData.map((h) => h.precipProb);
    if (mode === "wind") return hourlyData.map((h) => h.windNumeric);
    return hourlyData.map((h) => h.tempNumeric);
  }, [hourlyData, mode]);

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

  if (!weather || hourlyData.length === 0) {
    return null;
  }

  const tabs = [
    { id: "temp", label: t("tabTemperature") },
    { id: "precip", label: t("tabPrecipitation") },
    { id: "wind", label: t("tabWind") },
  ];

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
      {/* Header */}
      <div
        className="
          px-4
          sm:px-5
          py-3
          border-b
          border-zinc-100
          dark:border-zinc-800/80
          flex
          flex-wrap
          items-center
          justify-between
          gap-3
        "
      >
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t("hourlyForecastTitle")}
          </h2>
          {city && (
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              · {city}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Metric Switcher */}
          <div className="inline-flex items-center rounded-lg bg-zinc-100 dark:bg-zinc-800/80 p-0.5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`
                  px-2.5
                  py-1
                  rounded-md
                  text-[11px]
                  font-medium
                  transition-colors
                  ${
                    mode === tab.id
                      ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                  }
                `}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Scroll Arrows */}
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={scrollPrev}
              disabled={!canPrev}
              aria-label={t("prevHoursAria")}
              className="
                w-7
                h-7
                rounded-md
                border
                border-zinc-200
                dark:border-zinc-800
                flex
                items-center
                justify-center
                text-zinc-600
                dark:text-zinc-300
                hover:bg-zinc-50
                dark:hover:bg-zinc-800
                disabled:opacity-35
                disabled:hover:bg-transparent
                transition-colors
              "
            >
              <Icon
                icon={
                  dir === "rtl"
                    ? "solar:alt-arrow-right-linear"
                    : "solar:alt-arrow-left-linear"
                }
                className="text-sm"
              />
            </button>

            <button
              type="button"
              onClick={scrollNext}
              disabled={!canNext}
              aria-label={t("nextHoursAria")}
              className="
                w-7
                h-7
                rounded-md
                border
                border-zinc-200
                dark:border-zinc-800
                flex
                items-center
                justify-center
                text-zinc-600
                dark:text-zinc-300
                hover:bg-zinc-50
                dark:hover:bg-zinc-800
                disabled:opacity-35
                disabled:hover:bg-transparent
                transition-colors
              "
            >
              <Icon
                icon={
                  dir === "rtl"
                    ? "solar:alt-arrow-left-linear"
                    : "solar:alt-arrow-right-linear"
                }
                className="text-sm"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Trend Sparkline */}
      <Sparkline values={sparkValues} mode={mode} />

      {/* Carousel Strip */}
      <div
        ref={emblaRef}
        className="overflow-hidden cursor-grab active:cursor-grabbing"
      >
        <div className="flex">
          {hourlyData.map((item, index) => (
            <div
              key={`${item.time}-${index}`}
              className={`
                flex-[0_0_28%]
                sm:flex-[0_0_16.666%]
                md:flex-[0_0_12.5%]
                lg:flex-[0_0_10%]
                py-3.5
                px-2.5
                border-e
                border-zinc-100
                dark:border-zinc-800/80
                last:border-e-0
                flex
                flex-col
                items-center
                justify-between
                gap-2.5
                text-center
                select-none
                transition-colors
                ${
                  item.isCurrentHour
                    ? "bg-sky-50/70 dark:bg-sky-500/10"
                    : "hover:bg-zinc-50/80 dark:hover:bg-zinc-800/30"
                }
              `}
            >
              <span
                className={`
                  text-xs
                  tabular-nums
                  ${
                    item.isCurrentHour
                      ? "font-semibold text-sky-600 dark:text-sky-400"
                      : "font-medium text-zinc-500 dark:text-zinc-400"
                  }
                `}
              >
                {item.isCurrentHour ? t("now") : item.time}
              </span>

              <Icon
                icon={item.icon}
                className={`text-2xl ${item.iconTone}`}
              />

              {mode === "temp" && (
                <div className="space-y-1">
                  <p
                    dir="ltr"
                    className="text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100"
                  >
                    {item.temp}
                  </p>
                  {item.precipProb >= 15 ? (
                    <p
                      dir="ltr"
                      className="text-[11px] tabular-nums text-sky-600 dark:text-sky-400"
                    >
                      {item.precipProb}%
                    </p>
                  ) : (
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate max-w-[72px]">
                      {item.condition}
                    </p>
                  )}
                </div>
              )}

              {mode === "precip" && (
                <div className="space-y-1">
                  <p
                    dir="ltr"
                    className="text-sm font-semibold tabular-nums text-sky-600 dark:text-sky-400"
                  >
                    {item.precipProb}%
                  </p>
                  <p
                    dir="ltr"
                    className="text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400"
                  >
                    {formatPrecip(item.precipAmount)}
                  </p>
                </div>
              )}

              {mode === "wind" && (
                <div className="space-y-1">
                  <p
                    dir="ltr"
                    className="text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100"
                  >
                    {item.wind}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate max-w-[72px]">
                    {item.condition}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HourlyForecast;
