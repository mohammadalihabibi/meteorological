import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "./index.css";
import App from "./App.jsx";

import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { UnitProvider } from "./context/UnitContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <UnitProvider>
          <ThemeProvider>
            <App />
          </ThemeProvider>
        </UnitProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
);
