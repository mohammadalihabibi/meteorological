import { useCallback, useEffect, useState } from "react";
import { UnitContext } from "./useUnits";

export function UnitProvider({ children }) {
  const [unit, setUnit] = useState(() => {
    const saved = localStorage.getItem("unitSystem");
    return saved === "imperial" ? "imperial" : "metric";
  });

  useEffect(() => {
    localStorage.setItem("unitSystem", unit);
  }, [unit]);

  const toggleUnit = useCallback(() => {
    setUnit((prev) => (prev === "metric" ? "imperial" : "metric"));
  }, []);

  const convertTemp = useCallback(
    (celsius) => {
      if (celsius == null || Number.isNaN(Number(celsius))) return null;
      const val =
        unit === "imperial" ? (Number(celsius) * 9) / 5 + 32 : Number(celsius);
      return Math.round(val);
    },
    [unit],
  );

  const formatTemp = useCallback(
    (celsius, withSymbol = false) => {
      const converted = convertTemp(celsius);
      if (converted == null) return "—";
      if (!withSymbol) return `${converted}°`;
      return `${converted}°${unit === "imperial" ? "F" : "C"}`;
    },
    [convertTemp, unit],
  );

  const formatWind = useCallback(
    (kmh) => {
      if (kmh == null || Number.isNaN(Number(kmh))) return "—";
      if (unit === "imperial") {
        return `${Math.round(Number(kmh) * 0.621371)} mph`;
      }
      return `${Math.round(Number(kmh))} km/h`;
    },
    [unit],
  );

  const formatVisibility = useCallback(
    (meters) => {
      if (meters == null || Number.isNaN(Number(meters))) return "—";
      if (unit === "imperial") {
        const miles = (Number(meters) / 1609.34).toFixed(1);
        return `${miles} mi`;
      }
      const km = (Number(meters) / 1000).toFixed(0);
      return `${km} km`;
    },
    [unit],
  );

  const formatPrecip = useCallback(
    (mm) => {
      if (mm == null || Number.isNaN(Number(mm))) return "—";
      if (unit === "imperial") {
        return `${(Number(mm) * 0.0393701).toFixed(2)} in`;
      }
      return `${Number(mm).toFixed(1)} mm`;
    },
    [unit],
  );

  return (
    <UnitContext.Provider
      value={{
        unit,
        setUnit,
        toggleUnit,
        convertTemp,
        formatTemp,
        formatWind,
        formatVisibility,
        formatPrecip,
        tempUnitLabel: unit === "imperial" ? "°F" : "°C",
      }}
    >
      {children}
    </UnitContext.Provider>
  );
}
