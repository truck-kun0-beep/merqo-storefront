import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { StoreConfig } from '../api/schemas';
import { useSearchSuggest } from '../api/queries';
import { useCart } from '../context/cartContextInstance';
import { formatMoney } from '../lib/format';

export function Header({ config }: { config?: StoreConfig }) {
  const navigate = useNavigate();
  const { totalCount, openDrawer } = useCart();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 200);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setSuggestOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const { data: suggestData } = useSearchSuggest(debouncedQuery);
  const suggestions = suggestData?.items ?? [];

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setSuggestOpen(false);
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/products');
  }

  const navItems = config?.navigation ?? [];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[var(--container-max)] flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] text-[var(--color-text)] lg:hidden"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>

          <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-[var(--color-text)]">
            {config?.logo.url ? (
              <img src={config.logo.url} alt={config.name} className="h-8 w-auto" />
            ) : (
              <span>{config?.name ?? 'Merqo Storefront'}</span>
            )}
          </Link>
        </div>

        <nav aria-label="Main navigation" className="hidden items-center gap-5 lg:flex">
          {navItems.map((item) => {
            const to = item.type === 'COLLECTION' ? `/collections/${item.target}` : item.target;
            return (
              <Link
                key={`${item.type}-${item.target}`}
                to={to}
                className="text-sm font-medium text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
          <div ref={searchBoxRef} className="relative w-full max-w-[260px] sm:w-64">
            <form onSubmit={handleSearchSubmit} role="search">
              <label htmlFor="header-search" className="sr-only">
                Search products
              </label>
              <input
                id="header-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSuggestOpen(true);
                }}
                onFocus={() => setSuggestOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSuggestOpen(false);
                  }
                }}
                placeholder="Search shoes..."
                className="w-full rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-3.5 py-1.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-accent)] focus:bg-[var(--color-surface)] focus:outline-none"
              />
            </form>

            {suggestOpen && debouncedQuery.trim().length >= 2 && (
              <div
                role="listbox"
                aria-label="Search suggestions"
                className="absolute right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)]"
              >
                {suggestions.length > 0 ? (
                  <ul className="divide-y divide-[var(--color-border)]">
                    {suggestions.map((item) => (
                      <li key={item.slug}>
                        <Link
                          to={`/products/${item.slug}`}
                          onClick={() => setSuggestOpen(false)}
                          className="flex items-center gap-3 px-3 py-2 hover:bg-[var(--color-bg-subtle)]"
                        >
                          <img
                            src={item.image.thumbUrl || item.image.url}
                            alt=""
                            className="h-10 w-10 rounded-[var(--radius-sm)] object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-[var(--color-text)]">
                              {item.name}
                            </p>
                            <p className="text-xs font-semibold text-[var(--color-text-muted)]">
                              {formatMoney(item.price)}
                            </p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-3 py-2.5 text-xs text-[var(--color-text-subtle)]">
                    No matching products found.
                  </p>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open cart (${totalCount} items)`}
            className="inline-flex shrink-0 items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-1.5 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-bg-subtle)]"
          >
            <span>Cart</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-primary)] px-1.5 py-0.5 text-xs font-bold text-white">
              {totalCount}
            </span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 lg:hidden"
        >
          <ul className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const to = item.type === 'COLLECTION' ? `/collections/${item.target}` : item.target;
              return (
                <li key={`m-${item.type}-${item.target}`}>
                  <Link
                    to={to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-[var(--radius-sm)] px-2.5 py-1.5 text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-bg-subtle)]"
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
