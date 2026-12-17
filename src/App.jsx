import { Routes, Route, NavLink } from "react-router-dom";

import Navbar from "./components/Navbar";
import { useLanguage } from "./context/useLanguage";

import Home from "./pages/Home";
import Favorites from "./pages/Favorites";
import Settings from "./pages/Settings";
import About from "./pages/About";

function App() {
  const { t } = useLanguage();

  return (
    <div
      className="
        min-h-screen
        flex
        flex-col
        bg-zinc-50
        dark:bg-zinc-950
        text-zinc-900
        dark:text-zinc-100
        transition-colors
        duration-200
      "
    >
      <Navbar />

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </div>

      <footer className="border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white/60 dark:bg-zinc-950/60 mt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <p>{t("footerNote")}</p>

          <nav aria-label="Footer navigation" className="flex items-center gap-4">
            <NavLink to="/" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
              {t("navOverview")}
            </NavLink>
            <NavLink to="/favorites" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
              {t("navFavorites")}
            </NavLink>
            <NavLink to="/settings" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
              {t("navSettings")}
            </NavLink>
            <NavLink to="/about" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
              {t("navAbout")}
            </NavLink>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export default App;
