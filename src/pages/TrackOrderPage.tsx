import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useOrderTrack } from '../api/queries';
import { formatDate, formatMoney } from '../lib/format';

const STATUS_LABEL: Record<string, string> = {
  RECEIVED: 'Order Received',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOrder = searchParams.get('orderNumber') ?? '';
  const initialPhone = searchParams.get('phone') ?? '';

  const [orderInput, setOrderInput] = useState(initialOrder);
  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [submittedParams, setSubmittedParams] = useState({
    orderNumber: initialOrder,
    phone: initialPhone,
  });

  const shouldQuery = Boolean(submittedParams.orderNumber.trim() && submittedParams.phone.trim());
  const { data: order, isLoading, isError, error } = useOrderTrack(
    submittedParams.orderNumber,
    submittedParams.phone,
    shouldQuery,
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const orderNumber = orderInput.trim();
    const phone = phoneInput.trim();
    setSubmittedParams({ orderNumber, phone });
    const next = new URLSearchParams();
    if (orderNumber) next.set('orderNumber', orderNumber);
    if (phone) next.set('phone', phone);
    setSearchParams(next);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">Track Your Order</h1>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">
        Enter your order number and the mobile number used at checkout.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-5 sm:grid-cols-[1fr_1fr_auto]"
      >
        <div>
          <label htmlFor="track-order-number" className="block text-xs font-semibold">
            Order Number
          </label>
          <input
            id="track-order-number"
            type="text"
            required
            placeholder="MRQ-2026-1042"
            value={orderInput}
            onChange={(e) => setOrderInput(e.target.value)}
            className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="track-phone" className="block text-xs font-semibold">
            Phone Number
          </label>
          <input
            id="track-phone"
            type="tel"
            required
            placeholder="01712345678"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="self-end rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)]"
        >
          Track
        </button>
      </form>

      {isLoading && (
        <p className="mt-6 text-sm text-[var(--color-text-muted)]">Looking up order status...</p>
      )}

      {isError && (
        <div
          role="alert"
          className="mt-6 rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-4 text-sm text-[var(--color-danger)]"
        >
          {error instanceof Error ? error.message : 'Unable to find matching order.'}
        </div>
      )}

      {order && (
        <div className="mt-6 space-y-6 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-4">
            <div>
              <p className="text-xs text-[var(--color-text-subtle)]">Order Number</p>
              <p className="font-mono text-lg font-bold text-[var(--color-text)]">
                {order.orderNumber}
              </p>
            </div>
            <span className="rounded-[var(--radius-full)] bg-[var(--color-accent-soft)] px-3 py-1 text-xs font-bold text-[var(--color-accent)]">
              {STATUS_LABEL[order.status] ?? order.status}
            </span>
          </div>

          {order.courier && order.trackingCode && (
            <div className="rounded-[var(--radius-md)] bg-[var(--color-bg-subtle)] p-3.5 text-sm">
              <p>
                <strong>Courier:</strong> {order.courier}
              </p>
              <p>
                <strong>Tracking Code:</strong>{' '}
                <span className="font-mono">{order.trackingCode}</span>
              </p>
            </div>
          )}

          <div>
            <h2 className="text-sm font-bold text-[var(--color-text)]">Timeline</h2>
            <ol className="mt-3 space-y-3 border-l-2 border-[var(--color-border-strong)] pl-4">
              {order.timeline.map((step, idx) => (
                <li key={`${step.status}-${idx}`} className="relative">
                  <span className="absolute top-1.5 -left-[21px] h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
                  <p className="text-sm font-semibold text-[var(--color-text)]">
                    {STATUS_LABEL[step.status] ?? step.status}
                  </p>
                  <p className="text-xs text-[var(--color-text-subtle)]">{formatDate(step.at)}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="border-t border-[var(--color-border)] pt-4">
            <h2 className="text-sm font-bold text-[var(--color-text)]">Items</h2>
            <ul className="mt-2 space-y-1 text-sm text-[var(--color-text-muted)]">
              {order.items.map((item, idx) => (
                <li key={idx}>
                  {item.name} — Size {item.size} × {item.quantity}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-base font-bold text-[var(--color-text)]">
              Total: {formatMoney(order.total)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
