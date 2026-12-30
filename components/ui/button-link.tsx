import AppLink from "@/components/ui/app-link";
import type { ReactNode } from "react";

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  centered?: boolean;
}

/**
 * Link yang tampil seperti button. Jangan bungkus `<button>` di dalam
 * `<Link>`: elemen interaktif di dalam elemen interaktif itu tidak valid.
 * URL eksternal (http/https) otomatis dibuka di tab baru.
 */
export default function ButtonLink({
  href,
  children,
  variant = "primary",
  centered = false,
}: ButtonLinkProps) {
  const external = /^https?:\/\//.test(href);

  return (
    <AppLink
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`${variant === "primary" ? "btn-primary" : "btn-secondary"} ${
        centered ? "self-center" : "self-start"
      }`}
    >
      {children}
    </AppLink>
  );
}
