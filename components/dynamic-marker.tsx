import { connection } from "next/server";

/**
 * Penanda konten dinamis untuk generateMetadata yang membaca cookie
 * (bahasa aktif) pada halaman yang selain itu statis. Pola resmi
 * Next.js untuk Cache Components (lihat
 * node_modules/next/dist/docs/messages/next-prerender-dynamic-metadata.md):
 * komponen ini tidak merender apa pun dan selalu dinamis per request,
 * memberi tahu framework bahwa metadata dinamis pada route ini sah.
 */
export default async function DynamicMarker() {
  await connection();
  return null;
}
