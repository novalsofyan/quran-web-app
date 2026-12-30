import { NextResponse } from "next/server";
import { getAllTajwidSegments } from "@/lib/quran/tajwid";

export async function GET() {
  return NextResponse.json(getAllTajwidSegments(), {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
