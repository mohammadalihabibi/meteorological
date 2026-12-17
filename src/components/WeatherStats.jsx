import { Icon } from "@iconify/react";
import { useLanguage } from "../context/useLanguage";
import { useUnits } from "../context/useUnits";
import {
  getUvLevelKey,
  getUvToneClass,
  getWindDirectionKey,
} from "../utils/weatherFormatters";

function WeatherStats({ weather }) {
  const { t } = useLanguage();
  const { formatTemp, formatWind, formatVisibility } = useUnits();

  if (!weather?.current) {
    return null;
  }

  const c = weather.current;
  const windDirKey = getWindDirectionKey(c.wind_direction_10m);
  const uvVal = c.uv_index != null ? Math.round(c.uv_index * 10) / 10 : null;
  const uvLevel = getUvLevelKey(uvVal);
  const uvTone = getUvToneClass(uvVal);

  const cells = [
    {
      title: t("feelsLike"),
      value: formatTemp(c.apparent_temperature),
      sub: null,
      icon: "solar:temperature-linear",
    },
    {
      title: t("humidity"),
      value:
        c.relative_humidity_2m != null
          ? `${Math.round(c.relative_humidity_2m)}%`
          : "—",
      sub:
        c.dew_point_2m != null
          ? `${t("dewPoint")}: ${formatTemp(c.dew_point_2m)}`
          : null,
      icon: "solar:waterdrops-linear",
    },
    {
      title: t("windSpeed"),
      value: formatWind(c.wind_speed_10m),
      sub: [
        windDirKey ? t(windDirKey) : null,
        c.wind_gusts_10m != null
          ? `${t("gusts")}: ${formatWind(c.wind_gusts_10m)}`
          : null,
      ]
        .filter(Boolean)
        .join(" · "),
      icon: "solar:wind-linear",
    },
    {
      title: t("uvIndex"),
      value: uvVal != null ? String(uvVal) : "—",
      sub: uvVal != null ? t(uvLevel) : null,
      subClass: uvTone,
      icon: "solar:sun-linear",
    },
    {
      title: t("pressure"),
      value:
        c.pressure_msl != null ? `${Math.round(c.pressure_msl)} hPa` : "—",
      sub: null,
      icon: "solar:speedometer-middle-linear",
    },
    {
      title: t("visibility"),
      value: formatVisibility(c.visibility),
      sub: null,
      icon: "solar:eye-linear",
    },
  ];

  return (
    <section
      aria-label={t("feelsLike")}
      className="
        grid
        grid-cols-2
        sm:grid-cols-3
        gap-px
        bg-zinc-200/80
        dark:bg-zinc-800
        border
        border-zinc-200/80
        dark:border-zinc-800
        rounded-xl
        overflow-hidden
      "
    >
      {cells.map((item) => (
        <div
          key={item.title}
          className="bg-white dark:bg-zinc-900 p-3.5 sm:p-4 flex flex-col justify-between gap-2"
        >
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            <Icon icon={item.icon} className="text-sm shrink-0" />
            <span className="text-xs font-medium truncate">{item.title}</span>
          </div>

          <div>
            <p
              dir="ltr"
              className="text-base sm:text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 text-start"
            >
              {item.value}
            </p>
            {item.sub && (
              <p
                className={`mt-0.5 text-[11px] truncate ${
                  item.subClass || "text-zinc-400 dark:text-zinc-500"
                }`}
              >
                {item.sub}
              </p>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}

export default WeatherStats;
