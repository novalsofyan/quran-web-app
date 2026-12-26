"use client";

import { useSyncExternalStore } from "react";

// Tahun berjalan dihitung di client: `new Date()` tidak boleh dibaca saat
// prerender Cache Components. `getServerSnapshot` sengaja `null` agar
// server tidak pernah menghitung tanggal.
const subscribe = () => () => {};
const getYear = () => new Date().getFullYear();

export default function FooterYear() {
  const year = useSyncExternalStore(subscribe, getYear, () => null);
  return <>{year ?? ""}</>;
}
