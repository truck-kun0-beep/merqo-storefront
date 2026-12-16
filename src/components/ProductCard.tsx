import { Link } from 'react-router-dom';
import type { ProductBadge, ProductCard as ProductCardType } from '../api/schemas';
import { formatMoney } from '../lib/format';

const BADGE_META: Record<ProductBadge, { label: string; className: string }> = {
  SALE: {
    label: 'Sale',
    className: 'bg-[var(--color-sale-bg)] text-[var(--color-sale)]',
  },
  SOLD_OUT: {
    label: 'Sold out',
    className: 'bg-[var(--color-bg-muted)] text-[var(--color-text-muted)]',
  },
  LOW_STOCK: {
    label: 'Low stock',
    className: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]',
  },
  NEW: {
    label: 'New',
    className: 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]',
  },
};

export function ProductCard({ product }: { product: ProductCardType }) {
  const hasDiscount =
    product.compareAtPriceFrom !== null && product.compareAtPriceFrom > product.priceFrom;

  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] transition-shadow hover:shadow-[var(--shadow-md)]">
      <Link
        to={`/products/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-[var(--color-bg-subtle)]"
      >
        <img
          src={product.image.thumbUrl || product.image.url}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {product.badges.length > 0 && (
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            {product.badges.map((badge) => {
              const meta = BADGE_META[badge];
              return (
                <span
                  key={badge}
                  className={`rounded-[var(--radius-full)] px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${meta.className}`}
                >
                  {meta.label}
                </span>
              );
            })}
          </div>
        )}
        {product.discountPercent !== null && product.discountPercent > 0 && (
          <span className="absolute right-2.5 bottom-2.5 rounded-[var(--radius-sm)] bg-[var(--color-sale)] px-2 py-0.5 text-[11px] font-bold text-white">
            {product.discountPercent}% OFF
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-3.5">
        <span className="text-xs font-medium text-[var(--color-text-subtle)]">
          {product.category.name}
        </span>
        <Link
          to={`/products/${product.slug}`}
          className="line-clamp-2 text-sm font-semibold text-[var(--color-text)] hover:text-[var(--color-accent)]"
        >
          {product.name}
        </Link>
        <div className="mt-auto flex flex-wrap items-baseline gap-2 pt-2">
          <span className="text-base font-bold text-[var(--color-text)]">
            {formatMoney(product.priceFrom)}
          </span>
          {hasDiscount && product.compareAtPriceFrom !== null && (
            <span className="text-xs text-[var(--color-text-subtle)] line-through">
              {formatMoney(product.compareAtPriceFrom)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
