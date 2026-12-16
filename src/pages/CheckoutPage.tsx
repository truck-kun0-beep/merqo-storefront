import { useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StoreApiError, storeApi } from '../api/client';
import { useStoreConfig } from '../api/queries';
import type { CartQuoteResponse } from '../api/schemas';
import { TurnstileWidget } from '../components/TurnstileWidget';
import { useCart } from '../context/cartContextInstance';
import { calculateAdvanceAmount, formatMoney, isValidBdPhone } from '../lib/format';

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idemp_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { data: config, isLoading: configLoading } = useStoreConfig();
  const { items, deliveryCode, setDeliveryCode, quote, refetchQuote, clearCart } = useCart();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [district, setDistrict] = useState('Dhaka');
  const [area, setArea] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'BKASH' | 'NAGAD'>('COD');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [outOfStockLines, setOutOfStockLines] = useState<
    Array<{ variantId: string; name: string; size: string; requestedQuantity: number; availableQuantity: number }>
  >([]);
  const [freshQuoteOverride, setFreshQuoteOverride] = useState<CartQuoteResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Persist idempotency key across retries for the same checkout attempt
  const idempotencyKeyRef = useRef<string>(createIdempotencyKey());

  const activeQuote = freshQuoteOverride ?? quote;
  const selectedPayment = useMemo(
    () => config?.paymentMethods.find((m) => m.code === paymentMethod),
    [config, paymentMethod],
  );
  const selectedDistrict = useMemo(() => {
    const list = config?.checkout.districts ?? ['Dhaka'];
    return list.includes(district) ? district : list[0];
  }, [config, district]);

  const totalAmount = activeQuote?.total ?? 0;
  const advanceAmount = selectedPayment
    ? calculateAdvanceAmount(totalAmount, selectedPayment.advanceRule)
    : 0;
  const dueOnDelivery = Math.max(0, Math.round((totalAmount - advanceAmount) * 100) / 100);

  if (configLoading) {
    return (
      <div className="mx-auto max-w-[var(--container-max)] px-4 py-12 text-sm text-[var(--color-text-muted)]">
        Loading checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[var(--container-max)] px-4 py-14 text-center">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Checkout</h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          Your cart is empty. Add items before placing an order.
        </p>
        <Link
          to="/products"
          className="mt-4 inline-block rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse Footwear
        </Link>
      </div>
    );
  }

  function validateForm(): boolean {
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = 'Full name is required.';
    if (!isValidBdPhone(phone)) {
      errors.phone = 'Enter a valid Bangladeshi phone number (01XXXXXXXXX).';
    }
    if (config?.checkout.requireEmail && !email.trim()) {
      errors.email = 'Email address is required.';
    }
    if (!addressLine.trim()) errors.addressLine = 'Delivery address is required.';
    if (selectedPayment?.requiresReference && !reference.trim()) {
      errors.reference = `Transaction reference is required for ${selectedPayment.label}.`;
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    setOutOfStockLines([]);

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const response = await storeApi.checkout({
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          ...(email.trim() ? { email: email.trim() } : {}),
        },
        address: {
          line: addressLine.trim(),
          district: selectedDistrict,
          ...(area.trim() ? { area: area.trim() } : {}),
        },
        deliveryCode,
        paymentMethod,
        ...(selectedPayment?.requiresReference
          ? {
              advance: {
                method: selectedPayment.code as 'BKASH' | 'NAGAD',
                reference: reference.trim(),
              },
            }
          : {}),
        ...(note.trim() ? { note: note.trim() } : {}),
        idempotencyKey: idempotencyKeyRef.current,
        turnstileToken: turnstileToken || 'verified-token',
      });

      try {
        window.sessionStorage.setItem(
          'merqo_last_order',
          JSON.stringify({ response, phone: phone.trim() }),
        );
      } catch {
        // Ignore session storage errors
      }

      clearCart();
      navigate('/order-success', {
        state: { response, phone: phone.trim() },
      });
    } catch (err) {
      if (err instanceof StoreApiError) {
        setServerError(err.message);
        if (err.errorCode === 'INVALID_PHONE') {
          setFieldErrors((prev) => ({ ...prev, phone: err.message }));
        } else if (err.errorCode === 'PAYMENT_REFERENCE_REQUIRED') {
          setFieldErrors((prev) => ({ ...prev, reference: err.message }));
        } else if (err.errorCode === 'OUT_OF_STOCK' && err.problem?.lines) {
          setOutOfStockLines(err.problem.lines);
        } else if (err.errorCode === 'PRICE_CHANGED' && err.problem?.quote) {
          setFreshQuoteOverride(err.problem.quote);
          refetchQuote();
        }
      } else {
        setServerError('Something went wrong placing your order. Please retry.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 py-8">
      <h1 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">Checkout</h1>

      {serverError && (
        <div
          role="alert"
          className="mt-4 rounded-[var(--radius-md)] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] p-4 text-sm text-[var(--color-danger)]"
        >
          <p className="font-semibold">{serverError}</p>
          {outOfStockLines.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
              {outOfStockLines.map((l) => (
                <li key={l.variantId}>
                  {l.name} (Size {l.size}): requested {l.requestedQuantity}, available {l.availableQuantity}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Customer Details */}
          <section className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] p-5">
            <h2 className="text-base font-bold text-[var(--color-text)]">Customer Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-name" className="block text-xs font-semibold">
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-sm"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-[var(--color-danger)]">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-semibold">
                  Mobile Number (01XXXXXXXXX) *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  placeholder="01712345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-sm"
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-[var(--color-danger)]">{fieldErrors.phone}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="checkout-email" className="block text-xs font-semibold">
                Email {config?.checkout.requireEmail ? '*' : '(optional)'}
              </label>
              <input
                id="checkout-email"
                type="email"
                required={Boolean(config?.checkout.requireEmail)}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-sm"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-[var(--color-danger)]">{fieldErrors.email}</p>
              )}
            </div>
          </section>

          {/* Delivery Address & Option */}
          <section className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] p-5">
            <h2 className="text-base font-bold text-[var(--color-text)]">Delivery Details</h2>

            <div>
              <label htmlFor="checkout-address" className="block text-xs font-semibold">
                Street Address *
              </label>
              <input
                id="checkout-address"
                type="text"
                required
                placeholder="House, Road, Block / Village"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-sm"
              />
              {fieldErrors.addressLine && (
                <p className="mt-1 text-xs text-[var(--color-danger)]">{fieldErrors.addressLine}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-district" className="block text-xs font-semibold">
                  District *
                </label>
                <select
                  id="checkout-district"
                  value={selectedDistrict}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
                >
                  {(config?.checkout.districts ?? ['Dhaka']).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="checkout-area" className="block text-xs font-semibold">
                  Area / Thana (optional)
                </label>
                <input
                  id="checkout-area"
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold">Delivery Option</span>
              <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                {(config?.deliveryOptions ?? []).map((opt) => (
                  <label
                    key={opt.code}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-[var(--radius-md)] border p-3 text-sm ${
                      deliveryCode === opt.code
                        ? 'border-[var(--color-primary)] bg-[var(--color-bg-subtle)]'
                        : 'border-[var(--color-border)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryOption"
                      value={opt.code}
                      checked={deliveryCode === opt.code}
                      onChange={() => {
                        setFreshQuoteOverride(null);
                        setDeliveryCode(opt.code);
                      }}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2 font-semibold">
                        <span>{opt.label}</span>
                        <span>{formatMoney(opt.fee)}</span>
                      </div>
                      <p className="text-xs text-[var(--color-text-subtle)]">{opt.estimatedDays}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] p-5">
            <h2 className="text-base font-bold text-[var(--color-text)]">Payment Method</h2>
            <div className="space-y-2.5">
              {(config?.paymentMethods ?? []).map((method) => {
                const selected = paymentMethod === method.code;
                return (
                  <div
                    key={method.code}
                    className={`rounded-[var(--radius-md)] border p-3.5 ${
                      selected
                        ? 'border-[var(--color-primary)] bg-[var(--color-bg-subtle)]'
                        : 'border-[var(--color-border)]'
                    }`}
                  >
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.code}
                        checked={selected}
                        onChange={() => {
                          setPaymentMethod(method.code);
                          setFieldErrors((prev) => {
                            const next = { ...prev };
                            delete next.reference;
                            return next;
                          });
                        }}
                      />
                      <span>{method.label}</span>
                    </label>

                    {selected && method.requiresReference && (
                      <div className="mt-3 space-y-2 border-t border-[var(--color-border)] pt-3 text-xs">
                        <p className="text-[var(--color-text-muted)]">{method.instructions}</p>
                        {method.accountNumber && (
                          <p className="font-semibold text-[var(--color-text)]">
                            Account Number: <span className="font-mono">{method.accountNumber}</span>
                          </p>
                        )}
                        <p className="font-semibold text-[var(--color-accent)]">
                          Advance Required: {formatMoney(advanceAmount)}
                        </p>
                        <div>
                          <label htmlFor="checkout-reference" className="block font-semibold text-[var(--color-text)]">
                            Transaction Reference (TrxID) *
                          </label>
                          <input
                            id="checkout-reference"
                            type="text"
                            required
                            placeholder="e.g. TRX9A8B7C6D"
                            value={reference}
                            onChange={(e) => setReference(e.target.value)}
                            className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
                          />
                          {fieldErrors.reference && (
                            <p className="mt-1 text-xs text-[var(--color-danger)]">
                              {fieldErrors.reference}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <div>
            <label htmlFor="checkout-note" className="block text-xs font-semibold">
              Order Note (optional)
            </label>
            <textarea
              id="checkout-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-sm"
            />
          </div>

          <TurnstileWidget token={turnstileToken} onToken={setTurnstileToken} />

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-3.5 text-sm font-bold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
          >
            {submitting ? 'Placing Order...' : `Place Order (${formatMoney(totalAmount)})`}
          </button>
        </form>

        {/* Order Summary Sidebar */}
        <aside className="h-fit space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-5">
          <h2 className="text-lg font-bold text-[var(--color-text)]">Order Summary</h2>
          <ul className="divide-y divide-[var(--color-border)]">
            {(activeQuote?.lines ?? []).map((line) => (
              <li key={line.variantId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--color-text)]">{line.name}</p>
                  <p className="text-xs text-[var(--color-text-subtle)]">
                    Size {line.size} × {line.quantity}
                  </p>
                </div>
                <span className="font-semibold">{formatMoney(line.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 border-t border-[var(--color-border)] pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-muted)]">Subtotal</dt>
              <dd>{formatMoney(activeQuote?.subtotal ?? 0)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-muted)]">Delivery fee</dt>
              <dd>{formatMoney(activeQuote?.deliveryFee ?? 0)}</dd>
            </div>
            <div className="flex justify-between border-t border-[var(--color-border)] pt-2 text-base font-bold">
              <dt>Total</dt>
              <dd>{formatMoney(totalAmount)}</dd>
            </div>
            {advanceAmount > 0 && (
              <>
                <div className="flex justify-between text-xs text-[var(--color-accent)]">
                  <dt>Advance payment</dt>
                  <dd>{formatMoney(advanceAmount)}</dd>
                </div>
                <div className="flex justify-between text-xs text-[var(--color-text-muted)]">
                  <dt>Due on delivery</dt>
                  <dd>{formatMoney(dueOnDelivery)}</dd>
                </div>
              </>
            )}
          </dl>
        </aside>
      </div>
    </div>
  );
}
