import { NextResponse } from "next/server";
import { getOfflineMeta } from "@/lib/offline/server-data";

export async function GET() {
  const meta = await getOfflineMeta();
  return NextResponse.json(meta, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
