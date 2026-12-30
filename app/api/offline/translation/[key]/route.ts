import { NextResponse } from "next/server";
import {
  getOfflineTranslationPack,
  getTranslations,
} from "@/lib/quran/api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  const translations = await getTranslations();
  if (!translations.some((translation) => translation.key === key)) {
    return NextResponse.json({ error: "unknown translation" }, { status: 404 });
  }
  const pack = await getOfflineTranslationPack(key);
  return NextResponse.json(pack, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
