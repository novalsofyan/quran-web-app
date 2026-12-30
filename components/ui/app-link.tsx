"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { usePwaLocalContext } from "@/components/pwa/pwa-local-context";

type AppLinkProps = ComponentProps<typeof Link>;

/**
 * Tautan internal aplikasi: <Link> Next.js biasa di mode normal/SSR, tetapi
 * di mode baca lokal PWA klik internal ditangani client-side lewat
 * pushState (tanpa reload dan tanpa request RSC ke server, termasuk offline).
 */
export default function AppLink({
  href,
  onClick,
  prefetch,
  ...props
}: AppLinkProps) {
  const { localMode, navigate } = usePwaLocalContext();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const internal =
      typeof href === "string" && href.startsWith("/") && !href.startsWith("//");
    if (
      !localMode ||
      !internal ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const target = event.currentTarget.getAttribute("target");
    if (target && target !== "_self") return;
    if (event.currentTarget.hasAttribute("download")) return;
    if (navigate(href)) event.preventDefault();
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      prefetch={localMode ? false : prefetch}
      {...props}
    />
  );
}
