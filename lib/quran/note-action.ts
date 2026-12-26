"use server";

// Server Action untuk form "Koreksi ayat": meneruskan catatan pengguna
// LANGSUNG ke QuranEnc lewat POST /translations/note
// (https://quranenc.com/en/home/api — layanan QuranEnc di portal
// https://dev.islamiccontent.org/). Tidak ada auth; endpoint ini hanya
// dipanggil dari submit form eksplisit pengguna, bukan otomatis.

export type NoteActionState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; code: "missing" | "invalid" | "failed" };

const NOTE_URL = "https://quranenc.com/api/v1/translations/note";
const MAX_NOTE_LENGTH = 2000;

function optionalText(formData: FormData, name: string): string | undefined {
  const value = formData.get(name);
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().slice(0, MAX_NOTE_LENGTH);
  return trimmed.length > 0 ? trimmed : undefined;
}

export async function submitAyaNote(
  _prevState: NoteActionState,
  formData: FormData,
): Promise<NoteActionState> {
  const translationKey = optionalText(formData, "translation_key");
  const sura = Number.parseInt(String(formData.get("sura") ?? ""), 10);
  const aya = Number.parseInt(String(formData.get("aya") ?? ""), 10);
  const note = optionalText(formData, "note");

  if (!translationKey || !note) {
    return { status: "error", code: "missing" };
  }
  if (
    !Number.isInteger(sura) ||
    sura < 1 ||
    sura > 114 ||
    !Number.isInteger(aya) ||
    aya < 1
  ) {
    return { status: "error", code: "invalid" };
  }

  const email = optionalText(formData, "email");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", code: "invalid" };
  }

  try {
    const res = await fetch(NOTE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        translation_key: translationKey,
        sura,
        aya,
        note,
        suggested_translation: optionalText(formData, "suggested_translation"),
        name: optionalText(formData, "name"),
        email,
        source: "quran-web-app (Lucid Dreamworks Dev)",
      }),
    });
    if (!res.ok) return { status: "error", code: "failed" };
    const body = (await res.json().catch(() => null)) as { status?: number } | null;
    return body?.status === 1
      ? { status: "success" }
      : { status: "error", code: "failed" };
  } catch {
    return { status: "error", code: "failed" };
  }
}
