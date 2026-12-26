export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-6xl grow px-4 pt-10 pb-16 sm:px-6">
      <div className="animate-pulse" aria-busy="true">
        <div className="h-3 w-32 rounded-full bg-green-200 dark:bg-neutral-800" />
        <div className="mt-4 h-9 w-56 rounded-full bg-green-200 dark:bg-neutral-800" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className="rounded-3xl border border-green-900/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900"
            >
              <div className="h-4 w-2/3 rounded-full bg-green-100 dark:bg-neutral-800" />
              <div className="mt-4 h-4 w-1/3 rounded-full bg-green-100 dark:bg-neutral-800" />
              <div className="mt-6 h-9 w-28 rounded-full bg-green-100 dark:bg-neutral-800" />
            </div>
          ))}
        </div>
        <span className="sr-only">Loading…</span>
      </div>
    </main>
  );
}
