import { Icon } from "@iconify/react";
import { useLanguage } from "../context/useLanguage";
import {
  getAqiMeta,
  getCurrentMinutesInTimezone,
} from "../utils/weatherFormatters";

function parseMinutes(isoTime) {
  if (!isoTime) return null;
  const [h, m] = isoTime.slice(11, 16).split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function TodaySummary({ weather }) {
  const { t } = useLanguage();

  if (!weather?.daily) {
    return null;
  }

  const sunriseStr = weather.daily.sunrise?.[0];
  const sunsetStr = weather.daily.sunset?.[0];

  const sunrise = sunriseStr ? sunriseStr.slice(11, 16) : "--:--";
  const sunset = sunsetStr ? sunsetStr.slice(11, 16) : "--:--";

  const srMin = parseMinutes(sunriseStr);
  const ssMin = parseMinutes(sunsetStr);
  const nowMin = getCurrentMinutesInTimezone(weather.timezone || "UTC");

  let daylightParts = null;
  let sunProgress = null;

  if (srMin != null && ssMin != null && ssMin > srMin) {
    const total = ssMin - srMin;
    daylightParts = {
      hours: Math.floor(total / 60),
      minutes: total % 60,
    };

    const ratio = (nowMin - srMin) / total;
    sunProgress = Math.min(Math.max(ratio, 0), 1);
  }

  // Semi-circle arc geometry (viewBox 0 0 160 64)
  // Center (80, 56), radius 56: from (24, 56) to (136, 56)
  const angle = sunProgress != null ? Math.PI * (1 - sunProgress) : Math.PI;
  const sunX = 80 + 56 * Math.cos(angle);
  const sunY = 56 - 56 * Math.sin(angle);
  const isDaytime =
    srMin != null && ssMin != null && nowMin >= srMin && nowMin <= ssMin;

  const aqi = weather.airQuality;
  const aqiScore = aqi?.us_aqi != null ? Math.round(aqi.us_aqi) : null;
  const aqiMeta = getAqiMeta(aqiScore);

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Solar Cycle Arc */}
      <div
        aria-label={t("daylight")}
        className="
          bg-white
          dark:bg-zinc-900
          border
          border-zinc-200/80
          dark:border-zinc-800
          rounded-xl
          p-4
          sm:p-5
          flex
          flex-col
          justify-between
          gap-3
        "
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {t("sunrise")} · {t("sunset")}
          </span>
          {daylightParts && (
            <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              {t("daylight")}:{" "}
              <strong className="font-medium text-zinc-800 dark:text-zinc-200">
                {t("daylightValue", daylightParts)}
              </strong>
            </span>
          )}
        </div>

        {/* SVG Sun Arc */}
        <div className="flex items-center justify-center py-1">
          <svg
            viewBox="0 0 160 66"
            className="w-full max-w-[220px] h-16 overflow-visible"
            aria-hidden="true"
          >
            {/* Horizon line */}
            <line
              x1="12"
              y1="56"
              x2="148"
              y2="56"
              className="stroke-zinc-200 dark:stroke-zinc-800"
              strokeWidth="1"
            />
            {/* Full dashed arc */}
            <path
              d="M 24 56 A 56 56 0 0 1 136 56"
              fill="none"
              className="stroke-zinc-200 dark:stroke-zinc-700"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            {/* Active sun dot */}
            {sunProgress != null && (
              <circle
                cx={sunX}
                cy={sunY}
                r="4.5"
                className={
                  isDaytime
                    ? "fill-amber-500 dark:fill-amber-400"
                    : "fill-zinc-400 dark:fill-zinc-600"
                }
              />
            )}
          </svg>
        </div>

        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <Icon
              icon="solar:sunrise-linear"
              className="text-base text-amber-500 dark:text-amber-400"
            />
            <span className="text-zinc-500 dark:text-zinc-400">
              {t("sunrise")}
            </span>
            <span
              dir="ltr"
              className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100"
            >
              {sunrise}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Icon
              icon="solar:sunset-linear"
              className="text-base text-zinc-500 dark:text-zinc-400"
            />
            <span className="text-zinc-500 dark:text-zinc-400">
              {t("sunset")}
            </span>
            <span
              dir="ltr"
              className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100"
            >
              {sunset}
            </span>
          </div>
        </div>
      </div>

      {/* Air Quality Index (AQI) */}
      <div
        aria-label={t("airQuality")}
        className="
          bg-white
          dark:bg-zinc-900
          border
          border-zinc-200/80
          dark:border-zinc-800
          rounded-xl
          p-4
          sm:p-5
          flex
          flex-col
          justify-between
          gap-3
        "
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {t("airQuality")}
          </span>
          {aqiScore != null && (
            <span className={`text-xs font-semibold ${aqiMeta.tone}`}>
              {t(aqiMeta.key)}
            </span>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline gap-2">
            <span
              dir="ltr"
              className="text-2xl font-semibold tabular-nums text-zinc-950 dark:text-white"
            >
              {aqiScore != null ? aqiScore : "—"}
            </span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              {t("usAqiLabel")}
            </span>
          </div>

          <div
            dir="ltr"
            className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${aqiMeta.bar}`}
              style={{ width: `${aqiMeta.pct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
          <span>
            PM2.5:{" "}
            <strong dir="ltr" className="font-medium text-zinc-800 dark:text-zinc-200">
              {aqi?.pm2_5 != null ? `${Math.round(aqi.pm2_5)} µg/m³` : "—"}
            </strong>
          </span>
          <span>
            PM10:{" "}
            <strong dir="ltr" className="font-medium text-zinc-800 dark:text-zinc-200">
              {aqi?.pm10 != null ? `${Math.round(aqi.pm10)} µg/m³` : "—"}
            </strong>
          </span>
          <span>
            O₃:{" "}
            <strong dir="ltr" className="font-medium text-zinc-800 dark:text-zinc-200">
              {aqi?.ozone != null ? `${Math.round(aqi.ozone)} µg/m³` : "—"}
            </strong>
          </span>
        </div>
      </div>
    </section>
  );
}

export default TodaySummary;
