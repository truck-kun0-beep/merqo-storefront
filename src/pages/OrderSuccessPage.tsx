import { Link, useLocation } from 'react-router-dom';
import type { CheckoutResponse } from '../api/schemas';
import { formatMoney } from '../lib/format';

interface OrderSuccessState {
  response: CheckoutResponse;
  phone?: string;
}

function readPersistedOrder(): OrderSuccessState | null {
  try {
    const raw = window.sessionStorage.getItem('merqo_last_order');
    if (!raw) return null;
    return JSON.parse(raw) as OrderSuccessState;
  } catch {
    return null;
  }
}

export function OrderSuccessPage() {
  const location = useLocation();
  const state = (location.state as OrderSuccessState | null) ?? readPersistedOrder();

  if (!state?.response) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">No recent order found</h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          Look up an existing order on our tracking page.
        </p>
        <Link
          to="/track"
          className="mt-5 inline-block rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Track Order
        </Link>
      </div>
    );
  }

  const { response, phone } = state;
  const trackUrl = phone
    ? `/track?orderNumber=${encodeURIComponent(response.orderNumber)}&phone=${encodeURIComponent(phone)}`
    : `/track?orderNumber=${encodeURIComponent(response.orderNumber)}`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
        <span className="inline-block rounded-[var(--radius-full)] bg-[var(--color-success-bg)] px-3 py-1 text-xs font-bold text-[var(--color-success)]">
          Order Confirmed
        </span>
        <h1 className="mt-3 text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
          Thank you for your order
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          Order Number:{' '}
          <strong className="font-mono text-[var(--color-text)]">{response.orderNumber}</strong>
        </p>

        <dl className="mt-6 space-y-2 border-y border-[var(--color-border)] py-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-[var(--color-text-muted)]">Subtotal</dt>
            <dd>{formatMoney(response.totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--color-text-muted)]">Delivery fee</dt>
            <dd>{formatMoney(response.totals.deliveryFee)}</dd>
          </div>
          <div className="flex justify-between font-bold text-[var(--color-text)]">
            <dt>Total</dt>
            <dd>{formatMoney(response.totals.total)}</dd>
          </div>
          {response.totals.advancePaid > 0 && (
            <div className="flex justify-between text-[var(--color-accent)]">
              <dt>Advance submitted</dt>
              <dd>{formatMoney(response.totals.advancePaid)}</dd>
            </div>
          )}
          <div className="flex justify-between text-[var(--color-text-muted)]">
            <dt>Due on delivery</dt>
            <dd>{formatMoney(response.totals.dueOnDelivery)}</dd>
          </div>
        </dl>

        {response.nextSteps.length > 0 && (
          <div className="mt-5 space-y-1.5 text-sm text-[var(--color-text-muted)]">
            <h2 className="font-semibold text-[var(--color-text)]">Next Steps</h2>
            <ul className="list-disc space-y-1 pl-5">
              {response.nextSteps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={trackUrl}
            className="rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)]"
          >
            Track your order
          </Link>
          <Link
            to="/products"
            className="rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text)]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
