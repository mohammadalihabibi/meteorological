import { Icon } from "@iconify/react";
import { useLanguage } from "../context/useLanguage";
import { useUnits } from "../context/useUnits";
import { useDocumentMeta } from "../hooks/useDocumentMeta";

function About() {
  const { language, languages, t } = useLanguage();
  const { unit } = useUnits();

  useDocumentMeta({
    title: `${t("aboutTitle")} | ${t("brandName")}`,
    description: t("aboutIntro"),
    path: "/about",
  });

  const activeLang =
    languages.find((l) => l.code === language)?.label || language;

  const stack = [
    { name: "React 19", role: t("roleUI") },
    { name: "Tailwind CSS 4", role: t("roleStyling") },
    { name: "Vite", role: t("roleBuild") },
    { name: "React Router", role: t("roleRouting") },
    { name: "Embla Carousel", role: t("roleCarousel") },
    { name: "Open-Meteo & Windy", role: t("roleData") },
  ];

  const features = [
    {
      icon: "solar:cloud-sun-linear",
      title: t("feat1Title"),
      description: t("feat1Desc"),
    },
    {
      icon: "solar:wind-linear",
      title: t("feat2Title"),
      description: t("feat2Desc"),
    },
    {
      icon: "solar:map-point-linear",
      title: t("feat3Title"),
      description: t("feat3Desc"),
    },
    {
      icon: "solar:global-linear",
      title: t("feat4Title"),
      description: t("feat4Desc"),
    },
  ];

  const specs = [
    { label: t("versionLabel"), value: "2.0.0" },
    { label: t("dataSourceLabel"), value: "Open-Meteo & Windy" },
    { label: t("timezoneLabel"), value: t("timezoneAutoValue") },
    {
      label: t("unitsLabel"),
      value: unit === "imperial" ? "°F · mph · mi" : "°C · km/h · km",
    },
    { label: t("activeLangLabel"), value: activeLang },
  ];

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <header className="border-b border-zinc-200/80 dark:border-zinc-800 pb-5">
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          {t("aboutTitle")}
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 leading-7">
          {t("aboutIntro")}
        </p>
      </header>

      {/* Capabilities */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {t("capabilitiesTitle")}
        </h2>

        <div
          className="
            grid
            sm:grid-cols-2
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
          {features.map((item) => (
            <div
              key={item.title}
              className="bg-white dark:bg-zinc-900 p-5 space-y-2"
            >
              <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
                <Icon
                  icon={item.icon}
                  className="text-lg text-zinc-500 dark:text-zinc-400 shrink-0"
                />
                <h3 className="text-sm font-semibold">{item.title}</h3>
              </div>

              <p className="text-xs sm:text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Specs & Tech Stack */}
      <section className="grid md:grid-cols-2 gap-4">
        <div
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
          <div className="px-5 py-3.5 border-b border-zinc-100 dark:border-zinc-800/80">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {t("techTitle")}
            </h2>
          </div>

          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {stack.map((item) => (
              <div
                key={item.name}
                className="px-5 py-3 flex items-center justify-between gap-4"
              >
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {item.role}
                </span>
                <span
                  dir="ltr"
                  className="text-xs font-medium text-zinc-900 dark:text-zinc-100"
                >
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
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
          <div className="px-5 py-3.5 border-b border-zinc-100 dark:border-zinc-800/80">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {t("specsTitle")}
            </h2>
          </div>

          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {specs.map((row) => (
              <div
                key={row.label}
                className="px-5 py-3 flex items-center justify-between gap-4"
              >
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {row.label}
                </span>
                <span className="text-xs font-medium tabular-nums text-zinc-900 dark:text-zinc-100 text-end">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default About;
