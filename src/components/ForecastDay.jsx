import { Icon } from "@iconify/react";

function ForecastDay({
  day,
  icon,
  iconTone,
  description,
  precipProb,
  min,
  max,
  minVal,
  maxVal,
  rangeMin,
  rangeMax,
  open,
}) {
  const span = rangeMax - rangeMin;
  const hasRange =
    span > 0 && minVal != null && maxVal != null && !Number.isNaN(span);

  const leftPct = hasRange ? ((minVal - rangeMin) / span) * 100 : 0;
  const widthPct = hasRange
    ? Math.max(((maxVal - minVal) / span) * 100, 8)
    : 100;

  return (
    <div
      className={`
        px-4
        sm:px-5
        py-3.5
        flex
        items-center
        justify-between
        gap-3
        sm:gap-4
        cursor-pointer
        transition-colors
        duration-150
        ${
          open
            ? "bg-zinc-50 dark:bg-zinc-800/50"
            : "hover:bg-zinc-50/80 dark:hover:bg-zinc-800/30"
        }
      `}
    >
      {/* Day */}
      <div className="w-24 sm:w-28 shrink-0 text-start">
        <span
          className={`
            text-sm
            truncate
            block
            ${
              open
                ? "font-semibold text-zinc-950 dark:text-white"
                : "font-medium text-zinc-800 dark:text-zinc-200"
            }
          `}
        >
          {day}
        </span>
      </div>

      {/* Condition Icon + Label + Rain Prob */}
      <div className="flex-1 min-w-0 flex items-center gap-2.5">
        <Icon icon={icon} className={`text-xl shrink-0 ${iconTone}`} />
        <span className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 truncate">
          {description}
        </span>
        {precipProb >= 15 && (
          <span
            dir="ltr"
            className="text-[11px] font-medium tabular-nums text-sky-600 dark:text-sky-400 shrink-0"
          >
            {precipProb}%
          </span>
        )}
      </div>

      {/* Temperature Span */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <span
          dir="ltr"
          className="w-8 text-center text-sm tabular-nums text-zinc-500 dark:text-zinc-400"
        >
          {min}
        </span>

        {/* Proportional Range Bar */}
        <div
          dir="ltr"
          className="hidden sm:block w-24 md:w-32 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 relative overflow-hidden"
          aria-hidden="true"
        >
          {hasRange && (
            <div
              className="absolute top-0 bottom-0 rounded-full bg-sky-500/80 dark:bg-sky-400/80"
              style={{
                left: `${leftPct}%`,
                width: `${Math.min(widthPct, 100 - leftPct)}%`,
              }}
            />
          )}
        </div>

        <span
          dir="ltr"
          className="w-8 text-center text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100"
        >
          {max}
        </span>

        <Icon
          icon="solar:alt-arrow-down-linear"
          className={`
            text-base
            text-zinc-400
            dark:text-zinc-500
            transition-transform
            duration-200
            ${open ? "rotate-180 text-zinc-700 dark:text-zinc-200" : ""}
          `}
        />
      </div>
    </div>
  );
}

export default ForecastDay;
