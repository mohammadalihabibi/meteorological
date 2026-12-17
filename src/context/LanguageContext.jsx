import { useCallback, useEffect, useMemo, useState } from "react";
import { LANGUAGES, translate } from "../i18n/translations";
import { LanguageContext } from "./useLanguage";

function getInitialLanguage() {
  const saved = localStorage.getItem("language");
  if (saved && LANGUAGES.some((l) => l.code === saved)) {
    return saved;
  }

  const browserLang = navigator.language?.slice(0, 2).toLowerCase();
  if (browserLang && LANGUAGES.some((l) => l.code === browserLang)) {
    return browserLang;
  }

  return "fa";
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(getInitialLanguage);

  const currentLang = useMemo(
    () => LANGUAGES.find((item) => item.code === language) || LANGUAGES[0],
    [language],
  );

  useEffect(() => {
    const html = document.documentElement;
    html.lang = currentLang.code;
    html.dir = currentLang.dir;
    localStorage.setItem("language", currentLang.code);
  }, [currentLang]);

  const t = useCallback(
    (key, params) => translate(currentLang.code, key, params),
    [currentLang.code],
  );

  return (
    <LanguageContext.Provider
      value={{
        language: currentLang.code,
        dir: currentLang.dir,
        locale: currentLang.locale,
        languages: LANGUAGES,
        setLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}
