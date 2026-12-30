"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import {
  applyBackup,
  backupFileName,
  BACKUP_EXTENSION,
  BACKUP_MIME,
  createBackup,
  parseBackup,
  serializeBackup,
} from "@/lib/backup";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import { usePwaLocalMode } from "@/components/pwa/pwa-local-context";

// Status disimpan sebagai KODE (bukan teks yang sudah diterjemahkan) agar
// pesan notifikasi ikut berganti bahasa saat import mengubah locale aktif.
type BackupStatus =
  | { kind: "idle" }
  | { kind: "success"; code: "exported" | "imported" }
  | { kind: "error"; code: "invalid" | "version" };

/**
 * Export/import semua data lokal aplikasi (pengaturan, bookmark, terakhir
 * dibaca, lokasi tersimpan) sebagai satu file `.ldquran`. Murni client-side
 * (Blob download + <input type="file">), bisa dipindah antar perangkat/browser.
 */
export default function DataBackup() {
  const locale = useLocale();
  const strings = dictionaries[locale];
  const router = useRouter();
  const localMode = usePwaLocalMode();
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<BackupStatus>({ kind: "idle" });

  const handleExport = () => {
    try {
      const blob = new Blob([serializeBackup(createBackup())], {
        type: BACKUP_MIME,
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = backupFileName();
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setStatus({ kind: "success", code: "exported" });
    } catch {
      setStatus({ kind: "error", code: "invalid" });
    }
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset input agar file yang sama bisa dipilih ulang.
    event.target.value = "";
    if (!file) return;
    try {
      const result = parseBackup(await file.text());
      if (!result.ok) {
        setStatus({
          kind: "error",
          code: result.reason === "version" ? "version" : "invalid",
        });
        return;
      }
      applyBackup(result.backup);
      setStatus({ kind: "success", code: "imported" });
      if (!localMode) router.refresh();
    } catch {
      setStatus({ kind: "error", code: "invalid" });
    }
  };

  const statusMessage =
    status.kind === "success"
      ? status.code === "exported"
        ? strings.backupExportSuccess
        : strings.backupImportSuccess
      : status.kind === "error"
        ? status.code === "version"
          ? strings.backupImportVersionError
          : strings.backupImportError
        : "";

  return (
    <div>
      <p className="leading-relaxed text-neutral-600 dark:text-neutral-300">
        {strings.backupDesc}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
        {strings.backupItems}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={handleExport} className="btn-primary">
          {strings.backupExport}
        </button>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="btn-secondary"
        >
          {strings.backupImport}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={`${BACKUP_EXTENSION},${BACKUP_MIME}`}
          onChange={handleImport}
          className="sr-only"
          aria-label={strings.backupImport}
        />
      </div>
      <p className="mt-3 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
        {strings.backupImportHint}
      </p>
      {status.kind !== "idle" && (
        <p
          role={status.kind === "error" ? "alert" : "status"}
          className={`mt-3 text-sm font-medium ${
            status.kind === "error"
              ? "text-red-700 dark:text-red-300"
              : "text-green-800 dark:text-green-300"
          }`}
        >
          {statusMessage}
        </p>
      )}
    </div>
  );
}
