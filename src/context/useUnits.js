import { createContext, useContext } from "react";

export const UnitContext = createContext(null);

export function useUnits() {
  const context = useContext(UnitContext);
  if (!context) {
    throw new Error("useUnits must be used within a UnitProvider");
  }
  return context;
}
