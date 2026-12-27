import Link from "next/link";

const MAX_VISIBLE_PAGES = 5;

interface PaginationLabels {
  nav: string;
  first: string;
  prev: string;
  next: string;
  last: string;
}

interface PaginationProps {
  /** Path tujuan, misal "/quran-apps". Nomor halaman ditambahkan sebagai `?page=`. */
  basePath: string;
  totalPage: number;
  currentPage: number;
  labels?: PaginationLabels;
  /**
   * Query tambahan yang dipertahankan di semua tautan halaman,
   * mis. `{ q: "baqarah" }` atau `{ tag: "feature" }`.
   */
  query?: Record<string, string | undefined>;
}

const baseLinkClassName =
  "flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-neutral-950";

const idleLinkClassName = `${baseLinkClassName} border-green-900/15 bg-white text-neutral-700 hover:-translate-y-0.5 hover:border-green-600 hover:bg-green-50 hover:text-green-800 dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800`;

/** Server Component: tidak butuh hooks client (`useSearchParams`/`useEffect`). */
export default function Pagination({
  basePath,
  totalPage,
  currentPage,
  query,
  labels = {
    nav: "Pagination navigation",
    first: "First page",
    prev: "Previous page",
    next: "Next page",
    last: "Last page",
  },
}: PaginationProps) {
  const pageUrl = (page: number) => {
    const params = new URLSearchParams({ page: String(page) });
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value) params.set(key, value);
      }
    }
    return `${basePath}?${params.toString()}`;
  };

  const start = Math.max(
    1,
    Math.min(
      currentPage - Math.floor(MAX_VISIBLE_PAGES / 2),
      totalPage - MAX_VISIBLE_PAGES + 1,
    ),
  );
  const visiblePages = Array.from(
    { length: Math.min(MAX_VISIBLE_PAGES, totalPage) },
    (_, i) => start + i,
  );

  return (
    <nav
      aria-label={labels.nav}
      className="animate-fade-up mt-10 flex flex-wrap items-center justify-center gap-2"
    >
      {currentPage > 3 && (
        <Link href={pageUrl(1)} className={idleLinkClassName} aria-label={labels.first}>
          &laquo;
        </Link>
      )}

      {currentPage > 1 && (
        <Link
          href={pageUrl(currentPage - 1)}
          className={idleLinkClassName}
          aria-label={labels.prev}
        >
          &lsaquo;
        </Link>
      )}

      {visiblePages.map((page) => (
        <Link
          key={page}
          href={pageUrl(page)}
          aria-current={page === currentPage ? "page" : undefined}
          className={
            page === currentPage
              ? `${baseLinkClassName} border-green-700 bg-green-700 font-bold text-white shadow-md`
              : idleLinkClassName
          }
        >
          {page}
        </Link>
      ))}

      {currentPage < totalPage && (
        <Link
          href={pageUrl(currentPage + 1)}
          className={idleLinkClassName}
          aria-label={labels.next}
        >
          &rsaquo;
        </Link>
      )}

      {currentPage < totalPage - 2 && (
        <Link
          href={pageUrl(totalPage)}
          className={idleLinkClassName}
          aria-label={labels.last}
        >
          &raquo;
        </Link>
      )}
    </nav>
  );
}
