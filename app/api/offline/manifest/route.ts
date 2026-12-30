import { NextResponse } from "next/server";
import { getOfflineManifest } from "@/lib/offline/server-data";

export async function GET() {
  const manifest = await getOfflineManifest();
  return NextResponse.json(manifest, {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
