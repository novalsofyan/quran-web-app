export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-4xl grow px-4 pt-8 pb-16 sm:px-6">
      <div className="animate-pulse" aria-busy="true">
        <div className="h-4 w-44 rounded-full bg-green-200 dark:bg-neutral-800" />
        <div className="mt-6 h-44 rounded-[2rem] bg-green-200 dark:bg-neutral-800" />
        <div className="mt-8 space-y-4">
          {Array.from({ length: 3 }, (_, i) => (
            <div
              key={i}
              className="rounded-3xl border border-green-900/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900"
            >
              <div className="h-6 w-3/4 rounded-full bg-green-100 dark:bg-neutral-800" />
              <div className="mt-4 h-4 w-full rounded-full bg-green-100 dark:bg-neutral-800" />
              <div className="mt-2 h-4 w-2/3 rounded-full bg-green-100 dark:bg-neutral-800" />
            </div>
          ))}
        </div>
        <span className="sr-only">Loading…</span>
      </div>
    </main>
  );
}
