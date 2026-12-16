import { Link } from 'react-router-dom';
import { useCollections } from '../api/queries';

export function CollectionsIndexPage() {
  const { data, isLoading, isError, error, refetch } = useCollections();

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 py-8">
      <h1 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">Collections</h1>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">
        Explore footwear categories and seasonal drops.
      </p>

      {isLoading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-56 animate-pulse rounded-[var(--radius-lg)] bg-[var(--color-bg-muted)]" />
          ))}
        </div>
      ) : isError ? (
        <div role="alert" className="mt-6 rounded-[var(--radius-lg)] bg-[var(--color-danger-bg)] p-6 text-center">
          <p className="text-sm font-semibold text-[var(--color-danger)]">
            {error instanceof Error ? error.message : 'Unable to load collections.'}
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.items ?? []).map((col) => (
            <Link
              key={col.slug}
              to={`/collections/${col.slug}`}
              className="group overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] transition-shadow hover:shadow-[var(--shadow-md)]"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[var(--color-bg-subtle)]">
                <img
                  src={col.image.url}
                  alt={col.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[var(--color-text)]">{col.name}</h2>
                  <span className="text-xs font-medium text-[var(--color-text-subtle)]">
                    {col.productCount} items
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">{col.description}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
