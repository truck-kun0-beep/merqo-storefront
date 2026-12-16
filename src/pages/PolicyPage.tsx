import { Link } from 'react-router-dom';
import { useStoreConfig } from '../api/queries';

export function PolicyPage({ kind }: { kind: 'shipping' | 'returns' }) {
  const { data: config, isLoading } = useStoreConfig();

  const title = kind === 'shipping' ? 'Shipping Policy' : 'Returns & Exchanges';
  const body =
    kind === 'shipping' ? config?.policies.shipping : config?.policies.returns;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">{title}</h1>
      {isLoading ? (
        <p className="mt-4 text-sm text-[var(--color-text-muted)]">Loading policy...</p>
      ) : (
        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--color-text-muted)]">
          {body ?? 'Policy details are currently unavailable.'}
        </p>
      )}
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Page not found</h1>
      <p className="mt-2 text-sm text-[var(--color-text-muted)]">
        The page you requested does not exist.
      </p>
      <Link
        to="/"
        className="mt-5 inline-block rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white"
      >
        Back to Home
      </Link>
    </div>
  );
}
