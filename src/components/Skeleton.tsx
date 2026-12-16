export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]"
        >
          <div className="aspect-square animate-pulse bg-[var(--color-bg-muted)]" />
          <div className="space-y-2 p-3.5">
            <div className="h-3 w-16 animate-pulse rounded bg-[var(--color-bg-muted)]" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--color-bg-muted)]" />
            <div className="h-5 w-24 animate-pulse rounded bg-[var(--color-bg-muted)]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 py-8" aria-busy="true">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-[var(--radius-lg)] bg-[var(--color-bg-muted)]" />
        <div className="space-y-4">
          <div className="h-4 w-24 animate-pulse rounded bg-[var(--color-bg-muted)]" />
          <div className="h-8 w-2/3 animate-pulse rounded bg-[var(--color-bg-muted)]" />
          <div className="h-6 w-32 animate-pulse rounded bg-[var(--color-bg-muted)]" />
          <div className="grid grid-cols-4 gap-2 pt-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-11 animate-pulse rounded bg-[var(--color-bg-muted)]" />
            ))}
          </div>
          <div className="h-12 w-full animate-pulse rounded bg-[var(--color-bg-muted)]" />
        </div>
      </div>
    </div>
  );
}
