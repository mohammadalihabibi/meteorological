import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useLanguage } from "../context/useLanguage";

function CustomSelect({ value, options = [], onChange }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function getOptionValue(opt) {
    return typeof opt === "string" ? opt : opt.value;
  }

  function getOptionLabel(opt) {
    return typeof opt === "string" ? opt : opt.label;
  }

  const selectedOption = options.find((opt) => getOptionValue(opt) === value);
  const displayLabel = selectedOption ? getOptionLabel(selectedOption) : value;

  function handleSelect(item) {
    onChange(getOptionValue(item));
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative w-full sm:w-56">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`
          w-full
          h-10
          px-3.5
          rounded-lg
          bg-white
          dark:bg-zinc-950
          border
          text-sm
          font-medium
          flex
          items-center
          justify-between
          gap-2.5
          transition-colors
          duration-150
          ${
            open
              ? "border-sky-500 dark:border-sky-400"
              : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
          }
        `}
      >
        <span className="text-zinc-900 dark:text-zinc-100 truncate">
          {displayLabel}
        </span>

        <Icon
          icon="solar:alt-arrow-down-linear"
          className={`
            text-base
            text-zinc-400
            dark:text-zinc-500
            shrink-0
            transition-transform
            duration-150
            ${open ? "rotate-180 text-zinc-700 dark:text-zinc-300" : ""}
          `}
        />
      </button>

      {open && (
        <div
          className="
            absolute
            top-[calc(100%+6px)]
            end-0
            w-full
            z-50
            rounded-xl
            border
            border-zinc-200
            dark:border-zinc-800
            bg-white
            dark:bg-zinc-900
            shadow-lg
            p-1
            max-h-64
            overflow-y-auto
            overscroll-contain
          "
        >
          {options.length > 0 ? (
            options.map((item) => {
              const itemVal = getOptionValue(item);
              const itemLabel = getOptionLabel(item);
              const selected = value === itemVal;

              return (
                <button
                  key={itemVal}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`
                    w-full
                    px-3
                    py-2
                    rounded-lg
                    text-start
                    text-sm
                    flex
                    items-center
                    justify-between
                    gap-2
                    transition-colors
                    duration-100
                    ${
                      selected
                        ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-white font-medium"
                        : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                    }
                  `}
                >
                  <span className="truncate">{itemLabel}</span>

                  {selected && (
                    <Icon
                      icon="solar:check-read-linear"
                      className="text-base text-sky-600 dark:text-sky-400 shrink-0"
                    />
                  )}
                </button>
              );
            })
          ) : (
            <p className="px-3 py-2.5 text-center text-xs text-zinc-500 dark:text-zinc-400">
              {t("noOptions")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default CustomSelect;
