import { NextResponse } from "next/server";
import { getAllAyatText } from "@/lib/quran/quran-text";
import { isQuranTextId } from "@/lib/quran/text-choice";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ textId: string }> },
) {
  const { textId } = await params;
  if (!isQuranTextId(textId)) {
    return NextResponse.json({ error: "unknown text" }, { status: 404 });
  }
  return NextResponse.json(getAllAyatText(textId), {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
