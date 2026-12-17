import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { NavLink } from "react-router-dom";
import { useTheme } from "../context/useTheme";
import { useLanguage } from "../context/useLanguage";
import { useUnits } from "../context/useUnits";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);

  const { darkMode, toggleTheme } = useTheme();
  const { language, languages, setLanguage, t } = useLanguage();
  const { tempUnitLabel, toggleUnit } = useUnits();

  const currentLang =
    languages.find((item) => item.code === language) || languages[0];

  const menuItems = [
    { name: t("navOverview"), path: "/" },
    { name: t("navFavorites"), path: "/favorites" },
    { name: t("navSettings"), path: "/settings" },
    { name: t("navAbout"), path: "/about" },
  ];

  useEffect(() => {
    function handleClickOutside(event) {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setLangOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setLangOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header
      className="
        sticky
        top-0
        z-50
        w-full
        bg-white/85
        dark:bg-zinc-950/85
        backdrop-blur-md
        border-b
        border-zinc-200/80
        dark:border-zinc-800/80
        transition-colors
        duration-200
      "
    >
      <nav
        className="
          max-w-5xl
          mx-auto
          h-14
          px-4
          sm:px-6
          flex
          items-center
          justify-between
          gap-3
        "
      >
        {/* Brand */}
        <NavLink
          to="/"
          className="
            flex
            items-center
            gap-2.5
            shrink-0
            rounded-md
          "
        >
          <span
            className="
              w-7
              h-7
              rounded-lg
              bg-zinc-900
              dark:bg-zinc-100
              text-white
              dark:text-zinc-900
              flex
              items-center
              justify-center
            "
          >
            <Icon icon="solar:sun-2-linear" className="text-base" />
          </span>

          <span
            className="
              text-sm
              font-semibold
              tracking-tight
              text-zinc-900
              dark:text-zinc-100
            "
          >
            {t("brandName")}
          </span>
        </NavLink>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `
                  px-3
                  py-1.5
                  rounded-lg
                  text-sm
                  font-medium
                  transition-colors
                  duration-150
                  ${
                    isActive
                      ? "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-950 dark:text-white"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100/60 dark:hover:bg-zinc-900"
                  }
                `
              }
            >
              {item.name}
            </NavLink>
          ))}
        </div>

        {/* Actions: Unit + Language + Theme + Mobile Menu */}
        <div className="flex items-center gap-1.5">
          {/* Unit Switcher */}
          <button
            type="button"
            onClick={toggleUnit}
            aria-label={t("unitToggleAria")}
            title={t("unitToggleAria")}
            className="
              w-9
              h-9
              rounded-lg
              border
              border-zinc-200
              dark:border-zinc-800
              bg-white
              dark:bg-zinc-900
              text-zinc-700
              dark:text-zinc-300
              hover:bg-zinc-50
              dark:hover:bg-zinc-800
              hover:text-zinc-950
              dark:hover:text-white
              text-xs
              font-semibold
              tabular-nums
              flex
              items-center
              justify-center
              transition-colors
              duration-150
            "
          >
            {tempUnitLabel}
          </button>

          {/* Language Switcher */}
          <div ref={langRef} className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-label={t("languageLabel")}
              aria-expanded={langOpen}
              title={t("languageLabel")}
              className="
                h-9
                px-2.5
                rounded-lg
                border
                border-zinc-200
                dark:border-zinc-800
                bg-white
                dark:bg-zinc-900
                text-zinc-700
                dark:text-zinc-300
                hover:bg-zinc-50
                dark:hover:bg-zinc-800
                hover:text-zinc-950
                dark:hover:text-white
                flex
                items-center
                gap-1.5
                text-xs
                font-medium
                transition-colors
                duration-150
              "
            >
              <Icon icon="solar:global-linear" className="text-base" />
              <span>{currentLang.short}</span>
            </button>

            {langOpen && (
              <div
                className="
                  absolute
                  top-[calc(100%+6px)]
                  end-0
                  w-44
                  rounded-xl
                  border
                  border-zinc-200
                  dark:border-zinc-800
                  bg-white
                  dark:bg-zinc-900
                  shadow-lg
                  p-1
                  z-50
                  max-h-72
                  overflow-y-auto
                "
              >
                {languages.map((item) => {
                  const active = item.code === language;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        setLanguage(item.code);
                        setLangOpen(false);
                      }}
                      className={`
                        w-full
                        px-2.5
                        py-2
                        rounded-lg
                        text-start
                        text-xs
                        flex
                        items-center
                        justify-between
                        gap-2
                        transition-colors
                        ${
                          active
                            ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-white font-medium"
                            : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                        }
                      `}
                    >
                      <span>{item.label}</span>
                      <span className="text-[10px] font-mono text-zinc-400">
                        {item.short}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkMode ? t("toggleLightAria") : t("toggleDarkAria")}
            title={darkMode ? t("themeLight") : t("themeDark")}
            className="
              w-9
              h-9
              rounded-lg
              border
              border-zinc-200
              dark:border-zinc-800
              bg-white
              dark:bg-zinc-900
              text-zinc-600
              dark:text-zinc-300
              hover:bg-zinc-50
              dark:hover:bg-zinc-800
              hover:text-zinc-900
              dark:hover:text-white
              flex
              items-center
              justify-center
              transition-colors
              duration-150
            "
          >
            <Icon
              icon={darkMode ? "solar:sun-linear" : "solar:moon-linear"}
              className="text-lg"
            />
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? t("menuCloseAria") : t("menuOpenAria")}
            aria-expanded={menuOpen}
            className="
              md:hidden
              w-9
              h-9
              rounded-lg
              border
              border-zinc-200
              dark:border-zinc-800
              bg-white
              dark:bg-zinc-900
              text-zinc-700
              dark:text-zinc-200
              hover:bg-zinc-50
              dark:hover:bg-zinc-800
              flex
              items-center
              justify-center
              transition-colors
              duration-150
            "
          >
            <Icon
              icon={
                menuOpen
                  ? "solar:close-circle-linear"
                  : "solar:hamburger-menu-linear"
              }
              className="text-lg"
            />
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-3">
          <div className="max-w-5xl mx-auto flex flex-col gap-1">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `
                    px-3
                    py-2
                    rounded-lg
                    text-sm
                    font-medium
                    transition-colors
                    duration-150
                    ${
                      isActive
                        ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-white"
                        : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100/60 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100"
                    }
                  `
                }
              >
                {item.name}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
