"use client";

import { useContext } from "react";
import { ImportContext, type ImportContextValue } from "@/context/importContext";

export function useImport(): ImportContextValue {
  const context = useContext(ImportContext);
  if (!context) {
    throw new Error("useImport must be used within an <ImportProvider>.");
  }
  return context;
}
