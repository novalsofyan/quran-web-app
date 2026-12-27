"use client";

import { useEffect } from "react";
import {
  applyThemeToDocument,
  getThemeSnapshot,
  subscribeTheme,
} from "@/lib/theme";

/** Sinkronkan kelas `.dark` dengan tema tersimpan/perangkat (termasuk impor backup). */
export default function ThemeSync() {
  useEffect(() => {
    const sync = () => applyThemeToDocument(getThemeSnapshot());
    sync();
    return subscribeTheme(sync);
  }, []);

  return null;
}
