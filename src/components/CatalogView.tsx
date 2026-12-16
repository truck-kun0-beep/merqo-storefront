import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Facets, Pagination, ProductCard as ProductCardType } from '../api/schemas';
import { parseCatalogSearchParams } from '../lib/catalogQuery';
import { ProductCard } from './ProductCard';
import { ProductGridSkeleton } from './Skeleton';

interface CatalogViewProps {
  title: string;
  description?: string;
  items: ProductCardType[];
  pagination?: Pagination;
  facets?: Facets;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  showCategoryFilter?: boolean;
}

export function CatalogView({
  title,
  description,
  items,
  pagination,
  facets,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  showCategoryFilter = false,
}: CatalogViewProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const current = parseCatalogSearchParams(searchParams);

  function updateFilter(patch: Record<string, string | undefined>, resetPage = true) {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined || v === '') {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    if (resetPage) {
      next.delete('page');
    }
    setSearchParams(next);
  }

  function clearFilters() {
    const next = new URLSearchParams();
    if (current.q) next.set('q', current.q);
    setSearchParams(next);
  }

  const hasActiveFilters = Boolean(
    current.size ||
      current.minPrice !== undefined ||
      current.maxPrice !== undefined ||
      current.inStock ||
      current.onSale ||
      current.brand ||
      (showCategoryFilter && current.category),
  );

  const filterControls = (
    <div className="space-y-6">
      {showCategoryFilter && facets && facets.categories.length > 0 && (
        <div>
          <h3 className="text-xs font-bold tracking-wider text-[var(--color-text-subtle)] uppercase">
            Category
          </h3>
          <div className="mt-2 space-y-1.5">
            {facets.categories.map((cat) => (
              <label key={cat.slug} className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="category-filter"
                  checked={current.category === cat.slug}
                  onChange={() =>
                    updateFilter({ category: current.category === cat.slug ? undefined : cat.slug })
                  }
                />
                <span className="flex-1">{cat.name}</span>
                <span className="text-xs text-[var(--color-text-subtle)]">({cat.count})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {facets && facets.sizes.length > 0 && (
        <div>
          <h3 className="text-xs font-bold tracking-wider text-[var(--color-text-subtle)] uppercase">
            Size
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {facets.sizes.map((s) => {
              const active = current.size === s.value;
              return (
                <button
                  key={s.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFilter({ size: active ? undefined : s.value })}
                  className={`rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  {s.value}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-xs font-bold tracking-wider text-[var(--color-text-subtle)] uppercase">
          Price Range (BDT)
        </h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min-price" className="sr-only">
              Minimum price
            </label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              placeholder={facets ? String(facets.priceRange.min) : 'Min'}
              value={searchParams.get('minPrice') ?? ''}
              onChange={(e) => updateFilter({ minPrice: e.target.value || undefined })}
              className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className="sr-only">
              Maximum price
            </label>
            <input
              id="filter-max-price"
              type="number"
              min={0}
              placeholder={facets ? String(facets.priceRange.max) : 'Max'}
              value={searchParams.get('maxPrice') ?? ''}
              onChange={(e) => updateFilter({ maxPrice: e.target.value || undefined })}
              className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] px-2.5 py-1.5 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-bold tracking-wider text-[var(--color-text-subtle)] uppercase">
          Availability & Offers
        </h3>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={Boolean(current.inStock)}
            onChange={(e) => updateFilter({ inStock: e.target.checked ? 'true' : undefined })}
          />
          <span>In stock only</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={Boolean(current.onSale)}
            onChange={(e) => updateFilter({ onSale: e.target.checked ? 'true' : undefined })}
          />
          <span>On sale</span>
        </label>
      </div>

      {facets && facets.brands.length > 0 && (
        <div>
          <h3 className="text-xs font-bold tracking-wider text-[var(--color-text-subtle)] uppercase">
            Brand
          </h3>
          <div className="mt-2 space-y-1.5">
            {facets.brands.map((b) => (
              <label key={b.name} className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={current.brand === b.name}
                  onChange={() =>
                    updateFilter({ brand: current.brand === b.name ? undefined : b.name })
                  }
                />
                <span className="flex-1">{b.name}</span>
                <span className="text-xs text-[var(--color-text-subtle)]">({b.count})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] hover:bg-[var(--color-bg-subtle)]"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 py-8">
      <div className="border-b border-[var(--color-border)] pb-5">
        <h1 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">{title}</h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--color-text-muted)]">{description}</p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 py-1.5 text-sm font-medium lg:hidden"
          >
            {mobileFiltersOpen ? 'Hide Filters' : 'Filters'}
          </button>
          <p className="text-sm text-[var(--color-text-muted)]">
            {pagination ? `${pagination.totalItems} products` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="catalog-sort" className="text-sm text-[var(--color-text-muted)]">
            Sort by:
          </label>
          <select
            id="catalog-sort"
            value={current.sort ?? 'newest'}
            onChange={(e) => updateFilter({ sort: e.target.value })}
            className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="mt-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 lg:hidden">
          {filterControls}
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block" aria-label="Product filters">
          {filterControls}
        </aside>

        <div>
          {isLoading ? (
            <ProductGridSkeleton count={8} />
          ) : isError ? (
            <div
              role="alert"
              className="rounded-[var(--radius-lg)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-6 text-center"
            >
              <p className="text-sm font-semibold text-[var(--color-danger)]">
                {errorMessage || 'Could not load products.'}
              </p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
              >
                Retry
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-10 text-center">
              <p className="text-base font-semibold text-[var(--color-text)]">No matching footwear</p>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                Try clearing some filters or searching another term.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-8 flex flex-wrap items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => updateFilter({ page: String(pagination.page - 1) }, false)}
                    className="rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-1.5 text-sm font-medium disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: pagination.totalPages }).map((_, i) => {
                    const pageNum = i + 1;
                    const active = pageNum === pagination.page;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        aria-current={active ? 'page' : undefined}
                        onClick={() => updateFilter({ page: String(pageNum) }, false)}
                        className={`rounded-[var(--radius-md)] border px-3 py-1.5 text-sm font-semibold ${
                          active
                            ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                            : 'border-[var(--color-border)] hover:bg-[var(--color-bg-subtle)]'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => updateFilter({ page: String(pagination.page + 1) }, false)}
                    className="rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-1.5 text-sm font-medium disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
