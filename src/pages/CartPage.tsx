import { Link } from 'react-router-dom';
import { useStoreConfig } from '../api/queries';
import { useCart } from '../context/cartContextInstance';
import { formatMoney } from '../lib/format';

export function CartPage() {
  const { data: config } = useStoreConfig();
  const {
    items,
    deliveryCode,
    setDeliveryCode,
    quote,
    isQuoting,
    quoteError,
    updateQuantity,
    removeItem,
  } = useCart();

  const lines = quote?.lines ?? [];
  const issues = quote?.issues ?? [];
  const hasCheckoutableItems = lines.some((l) => l.quantity > 0);

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 py-8">
      <h1 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">Shopping Cart</h1>

      {quoteError && (
        <div
          role="alert"
          className="mt-4 rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-4 text-sm text-[var(--color-danger)]"
        >
          {quoteError.message}
        </div>
      )}

      {issues.length > 0 && (
        <div
          role="status"
          className="mt-4 space-y-1.5 rounded-[var(--radius-md)] border border-[var(--color-warning)]/30 bg-[var(--color-warning-bg)] p-4 text-sm text-[var(--color-warning)]"
        >
          <p className="font-bold">Cart updates from store</p>
          {issues.map((issue, idx) => (
            <p key={`${issue.variantId}-${idx}`}>{issue.message}</p>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-8 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-12 text-center">
          <p className="text-base font-semibold text-[var(--color-text)]">Your cart is empty</p>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Explore our footwear collections to add items.
          </p>
          <Link
            to="/products"
            className="mt-5 inline-block rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="divide-y divide-[var(--color-border)] rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]">
            {isQuoting && lines.length === 0 ? (
              <p className="p-8 text-center text-sm text-[var(--color-text-muted)]">
                Calculating latest prices and stock...
              </p>
            ) : (
              lines.map((line) => (
                <div key={line.variantId} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
                  <img
                    src={line.image.thumbUrl || line.image.url}
                    alt={line.name}
                    className="h-20 w-20 shrink-0 rounded-[var(--radius-md)] border border-[var(--color-border)] object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/products/${line.productSlug}`}
                      className="text-base font-semibold text-[var(--color-text)] hover:text-[var(--color-accent)]"
                    >
                      {line.name}
                    </Link>
                    <p className="text-xs text-[var(--color-text-subtle)]">
                      Size {line.size} · {line.color} · SKU {line.sku}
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
                  </div>

                  <div className="flex items-center gap-4">
                    {line.availability === 'SOLD_OUT' ? (
                      <span className="rounded-[var(--radius-full)] bg-[var(--color-danger-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--color-danger)]">
                        Out of stock
                      </span>
                    ) : (
                      <div className="inline-flex items-center rounded-[var(--radius-md)] border border-[var(--color-border)]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(line.variantId, line.quantity - 1)}
                          aria-label={`Decrease quantity for ${line.name}`}
                          className="px-3 py-1.5 text-sm hover:bg-[var(--color-bg-subtle)]"
                        >
                          −
                        </button>
                        <span className="min-w-8 text-center text-sm font-semibold">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={line.quantity >= line.maxQuantity}
                          onClick={() => updateQuantity(line.variantId, line.quantity + 1)}
                          aria-label={`Increase quantity for ${line.name}`}
                          className="px-3 py-1.5 text-sm hover:bg-[var(--color-bg-subtle)] disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    )}

                    <div className="w-24 text-right">
                      <p className="text-sm font-bold text-[var(--color-text)]">
                        {formatMoney(line.lineTotal)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(line.variantId)}
                        className="mt-0.5 text-xs text-[var(--color-text-subtle)] underline hover:text-[var(--color-danger)]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <aside className="h-fit space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-5">
            <h2 className="text-lg font-bold text-[var(--color-text)]">Order Summary</h2>

            {config?.deliveryOptions && config.deliveryOptions.length > 0 && (
              <div>
                <label
                  htmlFor="cart-delivery-option"
                  className="block text-xs font-semibold text-[var(--color-text)]"
                >
                  Delivery Zone
                </label>
                <select
                  id="cart-delivery-option"
                  value={deliveryCode}
                  onChange={(e) => setDeliveryCode(e.target.value)}
                  className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
                >
                  {config.deliveryOptions.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label} ({formatMoney(opt.fee)}) — {opt.estimatedDays}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <dl className="space-y-2 border-t border-[var(--color-border)] pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-[var(--color-text-muted)]">Subtotal</dt>
                <dd className="font-medium">{formatMoney(quote?.subtotal ?? 0)}</dd>
              </div>
              {(quote?.discountTotal ?? 0) > 0 && (
                <div className="flex justify-between text-[var(--color-success)]">
                  <dt>Discount savings</dt>
                  <dd>−{formatMoney(quote?.discountTotal ?? 0)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[var(--color-text-muted)]">Delivery fee</dt>
                <dd className="font-medium">{formatMoney(quote?.deliveryFee ?? 0)}</dd>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border)] pt-2 text-base font-bold">
                <dt>Total</dt>
                <dd>{formatMoney(quote?.total ?? 0)}</dd>
              </div>
            </dl>

            <Link
              to="/checkout"
              aria-disabled={!hasCheckoutableItems}
              className={`block w-full rounded-[var(--radius-md)] px-4 py-3 text-center text-sm font-semibold text-white ${
                hasCheckoutableItems
                  ? 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)]'
                  : 'pointer-events-none bg-[var(--color-text-subtle)] opacity-50'
              }`}
            >
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
