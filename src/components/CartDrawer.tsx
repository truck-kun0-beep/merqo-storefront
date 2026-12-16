import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/cartContextInstance';
import { formatMoney } from '../lib/format';

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    quote,
    isQuoting,
    quoteError,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closeDrawer();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const lines = quote?.lines ?? [];
  const issues = quote?.issues ?? [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="presentation" onClick={closeDrawer}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-[var(--color-surface)] shadow-[var(--shadow-lg)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
          <h2 className="text-lg font-bold text-[var(--color-text)]">Your Cart</h2>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart"
            className="rounded-[var(--radius-md)] px-2 py-1 text-sm text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)]"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {quoteError && (
            <div
              role="alert"
              className="mb-3 rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-3 text-xs text-[var(--color-danger)]"
            >
              {quoteError.message}
            </div>
          )}

          {issues.length > 0 && (
            <div
              role="status"
              className="mb-4 space-y-1 rounded-[var(--radius-md)] border border-[var(--color-warning)]/30 bg-[var(--color-warning-bg)] p-3 text-xs text-[var(--color-warning)]"
            >
              {issues.map((issue, idx) => (
                <p key={`${issue.variantId}-${idx}`}>{issue.message}</p>
              ))}
            </div>
          )}

          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm text-[var(--color-text-muted)]">Your cart is empty.</p>
              <Link
                to="/products"
                onClick={closeDrawer}
                className="mt-4 inline-block rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
              >
                Browse Footwear
              </Link>
            </div>
          ) : lines.length === 0 && isQuoting ? (
            <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
              Updating cart prices and stock...
            </p>
          ) : (
            <ul className="divide-y divide-[var(--color-border)]">
              {lines.map((line) => (
                <li key={line.variantId} className="flex gap-3 py-4">
                  <img
                    src={line.image.thumbUrl || line.image.url}
                    alt={line.name}
                    className="h-18 w-18 shrink-0 rounded-[var(--radius-md)] border border-[var(--color-border)] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/products/${line.productSlug}`}
                      onClick={closeDrawer}
                      className="block truncate text-sm font-semibold text-[var(--color-text)] hover:text-[var(--color-accent)]"
                    >
                      {line.name}
                    </Link>
                    <p className="text-xs text-[var(--color-text-subtle)]">
                      Size {line.size} · {line.color}
                    </p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-sm font-bold text-[var(--color-text)]">
                        {formatMoney(line.price)}
                      </span>
                      {line.compareAtPrice !== null && line.compareAtPrice > line.price && (
                        <span className="text-xs text-[var(--color-text-subtle)] line-through">
                          {formatMoney(line.compareAtPrice)}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      {line.availability === 'SOLD_OUT' ? (
                        <span className="text-xs font-semibold text-[var(--color-danger)]">
                          Out of stock
                        </span>
                      ) : (
                        <div className="inline-flex items-center rounded-[var(--radius-md)] border border-[var(--color-border)]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(line.variantId, line.quantity - 1)}
                            aria-label={`Decrease quantity for ${line.name}`}
                            className="px-2.5 py-1 text-sm hover:bg-[var(--color-bg-subtle)]"
                          >
                            −
                          </button>
                          <span className="px-2.5 text-xs font-semibold">{line.quantity}</span>
                          <button
                            type="button"
                            disabled={line.quantity >= line.maxQuantity}
                            onClick={() => updateQuantity(line.variantId, line.quantity + 1)}
                            aria-label={`Increase quantity for ${line.name}`}
                            className="px-2.5 py-1 text-sm hover:bg-[var(--color-bg-subtle)] disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => removeItem(line.variantId)}
                        className="text-xs font-medium text-[var(--color-text-subtle)] underline hover:text-[var(--color-danger)]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-5 py-4">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-[var(--color-text-muted)]">
                <span>Subtotal</span>
                <span>{formatMoney(quote?.subtotal ?? 0)}</span>
              </div>
              <div className="flex justify-between text-[var(--color-text-muted)]">
                <span>Delivery</span>
                <span>{formatMoney(quote?.deliveryFee ?? 0)}</span>
              </div>
              <div className="flex justify-between pt-1 text-base font-bold text-[var(--color-text)]">
                <span>Estimated Total</span>
                <span>{formatMoney(quote?.total ?? 0)}</span>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 py-2.5 text-center text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-bg-muted)]"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)]"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
