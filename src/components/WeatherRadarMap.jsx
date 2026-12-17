import { useState } from "react";
import { Icon } from "@iconify/react";
import { useLanguage } from "../context/useLanguage";
import { useUnits } from "../context/useUnits";

function WeatherRadarMap({ cityInfo }) {
  const { t } = useLanguage();
  const { unit } = useUnits();

  const [open, setOpen] = useState(true);
  const [overlay, setOverlay] = useState("wind"); // wind | temp | rain | clouds

  if (!cityInfo) return null;

  const layers = [
    { id: "wind", label: t("layerWind") },
    { id: "temp", label: t("layerTemp") },
    { id: "rain", label: t("layerRain") },
    { id: "clouds", label: t("layerClouds") },
  ];

  const metricTemp = unit === "imperial" ? "°F" : "°C";
  const metricWind = unit === "imperial" ? "mph" : "km/h";

  const src = `https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=${encodeURIComponent(
    metricTemp,
  )}&metricWind=${encodeURIComponent(metricWind)}&zoom=7&overlay=${overlay}&product=ecmwf&level=surface&lat=${cityInfo.lat}&lon=${cityInfo.lon}&detailLat=${cityInfo.lat}&detailLon=${cityInfo.lon}&marker=true`;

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
          <Icon
            icon="solar:map-linear"
            className="text-base text-zinc-500 dark:text-zinc-400"
          />
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t("liveMapTitle")}
          </h2>
          <span className="text-xs text-zinc-400 dark:text-zinc-500">
            · {cityInfo.name}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {open && (
            <div className="inline-flex items-center rounded-lg bg-zinc-100 dark:bg-zinc-800/80 p-0.5">
              {layers.map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setOverlay(layer.id)}
                  className={`
                    px-2.5
                    py-1
                    rounded-md
                    text-[11px]
                    font-medium
                    transition-colors
                    ${
                      overlay === layer.id
                        ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs"
                        : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                    }
                  `}
                >
                  {layer.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="
              h-7
              px-2.5
              rounded-md
              border
              border-zinc-200
              dark:border-zinc-800
              text-xs
              font-medium
              text-zinc-600
              dark:text-zinc-300
              hover:bg-zinc-50
              dark:hover:bg-zinc-800
              transition-colors
            "
          >
            {open ? t("hideMap") : t("showMap")}
          </button>
        </div>
      </div>

      {open && (
        <div className="w-full h-72 sm:h-80 bg-zinc-100 dark:bg-zinc-950">
          <iframe
            title={`${t("liveMapTitle")} - ${cityInfo.name}`}
            src={src}
            loading="lazy"
            className="w-full h-full border-0"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      )}
    </section>
  );
}

export default WeatherRadarMap;
