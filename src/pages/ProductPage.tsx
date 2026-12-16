import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { storeApi } from '../api/client';
import { useProduct, useProductReviews, useStoreConfig } from '../api/queries';
import type { Availability } from '../api/schemas';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailSkeleton } from '../components/Skeleton';
import { TurnstileWidget } from '../components/TurnstileWidget';
import { useCart } from '../context/cartContextInstance';
import { formatDate, formatMoney } from '../lib/format';

const AVAILABILITY_META: Record<Availability, { label: string; dotClass: string }> = {
  IN_STOCK: { label: 'In stock', dotClass: 'bg-[var(--color-success)]' },
  LOW_STOCK: { label: 'Low stock', dotClass: 'bg-[var(--color-warning)]' },
  SOLD_OUT: { label: 'Sold out', dotClass: 'bg-[var(--color-text-subtle)]' },
};

export function ProductPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { data: config } = useStoreConfig();
  const { data: product, isLoading, isError, error, refetch } = useProduct(slug);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [reviewsPage, setReviewsPage] = useState(1);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewName, setReviewName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );

  const reviewsQuery = useProductReviews(slug, reviewsPage);

  const activeVariant = useMemo(() => {
    if (!product?.variants.length) return null;
    if (selectedVariantId) {
      const explicit = product.variants.find((v) => v.id === selectedVariantId);
      if (explicit) return explicit;
    }
    return product.variants.find((v) => v.availability !== 'SOLD_OUT') ?? product.variants[0];
  }, [product, selectedVariantId]);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (isError || !product) {
    return (
      <div className="mx-auto max-w-[var(--container-max)] px-4 py-14 text-center">
        <h1 className="text-xl font-bold text-[var(--color-text)]">Product unavailable</h1>
        <p className="mt-2 text-sm text-[var(--color-danger)]">
          {error instanceof Error ? error.message : 'Unable to load product details.'}
        </p>
        <div className="mt-4 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
          >
            Retry
          </button>
          <Link
            to="/products"
            className="rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-4 py-2 text-sm font-semibold"
          >
            Browse products
          </Link>
        </div>
      </div>
    );
  }

  const gallery = product.images.length > 0 ? product.images : [product.image];
  const mainImage = gallery[selectedImageIdx % gallery.length];
  const isSoldOut = !activeVariant || activeVariant.availability === 'SOLD_OUT' || activeVariant.maxQuantity === 0;
  const maxQty = activeVariant?.maxQuantity ?? 0;
  const clampedQuantity = isSoldOut ? 0 : Math.min(Math.max(1, quantity), maxQty);
  const availMeta = AVAILABILITY_META[activeVariant?.availability ?? 'SOLD_OUT'];

  const displayPrice = activeVariant?.price ?? product.priceFrom;
  const displayCompareAt = activeVariant ? activeVariant.compareAtPrice : product.compareAtPriceFrom;
  const displayDiscount = activeVariant ? activeVariant.discountPercent : product.discountPercent;

  function handleSelectVariant(variantId: string) {
    setSelectedVariantId(variantId);
    const nextVariant = product?.variants.find((v) => v.id === variantId);
    if (nextVariant && nextVariant.maxQuantity > 0) {
      setQuantity((prev) => Math.min(Math.max(1, prev), nextVariant.maxQuantity));
    }
  }

  function handleAddToCart() {
    if (!activeVariant || isSoldOut) return;
    addItem(activeVariant.id, clampedQuantity, { openDrawer: true });
  }

  function handleBuyNow() {
    if (!activeVariant || isSoldOut) return;
    addItem(activeVariant.id, clampedQuantity, { openDrawer: false });
    navigate('/checkout');
  }

  async function handleReviewSubmit(e: FormEvent) {
    e.preventDefault();
    if (!product) return;
    setReviewSubmitting(true);
    setReviewFeedback(null);
    try {
      const res = await storeApi.submitProductReview(product.slug, {
        rating: reviewRating,
        name: reviewName.trim(),
        text: reviewText.trim(),
        turnstileToken: turnstileToken || 'verified-token',
      });
      setReviewFeedback({ type: 'success', message: res.message });
      setReviewName('');
      setReviewText('');
      setReviewRating(5);
    } catch (err) {
      setReviewFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to submit review.',
      });
    } finally {
      setReviewSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 py-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[var(--color-text-subtle)]">
        <Link to="/" className="hover:underline">
          Home
        </Link>{' '}
        /{' '}
        <Link to={`/collections/${product.category.slug}`} className="hover:underline">
          {product.category.name}
        </Link>{' '}
        / <span className="text-[var(--color-text)]">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div className="space-y-3">
          <div className="aspect-square overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)]">
            <img
              src={mainImage.url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`View image ${idx + 1}`}
                  aria-pressed={idx === selectedImageIdx}
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`h-18 w-18 shrink-0 overflow-hidden rounded-[var(--radius-md)] border-2 ${
                    idx === selectedImageIdx
                      ? 'border-[var(--color-primary)]'
                      : 'border-[var(--color-border)]'
                  }`}
                >
                  <img src={img.thumbUrl || img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info & actions */}
        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[var(--color-text-subtle)] uppercase">
              {product.brand} · {product.category.name}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
              {product.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-text)]">
                <span className={`inline-block h-2.5 w-2.5 rounded-full ${availMeta.dotClass}`} />
                {availMeta.label}
              </span>
              {product.reviewSummary.count > 0 && (
                <a href="#reviews" className="text-[var(--color-text-muted)] hover:underline">
                  ★ {product.reviewSummary.average.toFixed(1)} ({product.reviewSummary.count} reviews)
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-bold text-[var(--color-text)]">
              {formatMoney(displayPrice)}
            </span>
            {displayCompareAt !== null && displayCompareAt > displayPrice && (
              <span className="text-base text-[var(--color-text-subtle)] line-through">
                {formatMoney(displayCompareAt)}
              </span>
            )}
            {displayDiscount !== null && displayDiscount > 0 && (
              <span className="rounded-[var(--radius-sm)] bg-[var(--color-sale-bg)] px-2 py-0.5 text-xs font-bold text-[var(--color-sale)]">
                {displayDiscount}% OFF
              </span>
            )}
          </div>

          {/* Size selector */}
          <div>
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-[var(--color-text)]">
                Select Size{activeVariant ? `: ${activeVariant.size}` : ''}
              </span>
              {activeVariant && (
                <span className="font-mono text-xs text-[var(--color-text-subtle)]">
                  SKU: {activeVariant.sku}
                </span>
              )}
            </div>

            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {product.variants.map((variant) => {
                const soldOut = variant.availability === 'SOLD_OUT' || variant.maxQuantity === 0;
                const selected = activeVariant?.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={soldOut}
                    aria-pressed={selected}
                    onClick={() => handleSelectVariant(variant.id)}
                    className={`rounded-[var(--radius-md)] border px-3 py-2 text-sm font-semibold transition-colors ${
                      soldOut
                        ? 'cursor-not-allowed border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-text-subtle)] line-through opacity-60'
                        : selected
                          ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                          : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <span>{variant.size}</span>
                    {soldOut && <span className="block text-[10px] font-normal no-underline">Sold out</span>}
                  </button>
                );
              })}
            </div>
            {activeVariant?.availability === 'LOW_STOCK' && (
              <p className="mt-1.5 text-xs font-medium text-[var(--color-warning)]">
                Only {activeVariant.maxQuantity} left in this size.
              </p>
            )}
          </div>

          {/* Quantity & CTAs */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold text-[var(--color-text)]">Quantity</span>
              <div className="inline-flex items-center rounded-[var(--radius-md)] border border-[var(--color-border)]">
                <button
                  type="button"
                  disabled={isSoldOut || clampedQuantity <= 1}
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  aria-label="Decrease quantity"
                  className="px-3 py-1.5 text-base font-medium hover:bg-[var(--color-bg-subtle)] disabled:opacity-40"
                >
                  −
                </button>
                <span data-testid="product-quantity" className="min-w-8 text-center text-sm font-semibold">
                  {clampedQuantity}
                </span>
                <button
                  type="button"
                  disabled={isSoldOut || clampedQuantity >= maxQty}
                  onClick={() => setQuantity((prev) => Math.min(maxQty, prev + 1))}
                  aria-label="Increase quantity"
                  className="px-3 py-1.5 text-base font-medium hover:bg-[var(--color-bg-subtle)] disabled:opacity-40"
                >
                  +
                </button>
              </div>
              {!isSoldOut && (
                <span className="text-xs text-[var(--color-text-subtle)]">Max {maxQty} per order</span>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={isSoldOut}
                onClick={handleAddToCart}
                className="rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSoldOut ? 'Sold Out' : 'Add to cart'}
              </button>
              <button
                type="button"
                disabled={isSoldOut}
                onClick={handleBuyNow}
                className="rounded-[var(--radius-md)] border border-[var(--color-primary)] bg-[var(--color-surface)] px-5 py-3 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-bg-subtle)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Buy it now
              </button>
            </div>
          </div>

          {/* Accordions */}
          <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
            <details open className="group py-3">
              <summary className="cursor-pointer list-none font-semibold text-[var(--color-text)]">
                Description
              </summary>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--color-text-muted)]">
                {product.description}
              </p>
            </details>

            <details className="group py-3">
              <summary className="cursor-pointer list-none font-semibold text-[var(--color-text)]">
                Shipping & Returns
              </summary>
              <div className="mt-2 space-y-2 whitespace-pre-line text-sm leading-relaxed text-[var(--color-text-muted)]">
                <p>{config?.policies.shipping ?? 'Standard courier delivery across Bangladesh.'}</p>
                <p>{config?.policies.returns ?? '7-day unused exchange policy.'}</p>
              </div>
            </details>
          </div>

          {/* Size chart */}
          {product.sizeChart && (
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] p-4">
              <h2 className="text-sm font-bold text-[var(--color-text)]">{product.sizeChart.title}</h2>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] text-[var(--color-text-subtle)]">
                      {product.sizeChart.columns.map((col) => (
                        <th key={col} className="py-1.5 pr-3 font-semibold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {product.sizeChart.rows.map((row, idx) => (
                      <tr key={idx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="py-1.5 pr-3 text-[var(--color-text-muted)]">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <section id="reviews" className="mt-14 border-t border-[var(--color-border)] pt-10">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="text-xl font-bold text-[var(--color-text)]">Customer Reviews</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Average ★ {product.reviewSummary.average.toFixed(1)} out of 5 ({product.reviewSummary.count}{' '}
              reviews)
            </p>

            <div className="mt-5 space-y-4">
              {reviewsQuery.isLoading ? (
                <p className="text-sm text-[var(--color-text-muted)]">Loading reviews...</p>
              ) : (reviewsQuery.data?.items ?? []).length === 0 ? (
                <p className="text-sm text-[var(--color-text-muted)]">
                  No approved reviews yet. Be the first to share your feedback.
                </p>
              ) : (
                (reviewsQuery.data?.items ?? []).map((rev) => (
                  <article
                    key={rev.id}
                    className="rounded-[var(--radius-lg)] border border-[var(--color-border)] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--color-text)]">{rev.name}</span>
                      <span className="text-xs text-[var(--color-text-subtle)]">
                        {formatDate(rev.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[var(--color-warning)]">
                      {'★'.repeat(rev.rating)}
                      {'☆'.repeat(5 - rev.rating)}
                    </p>
                    <p className="mt-2 whitespace-pre-line text-sm text-[var(--color-text-muted)]">
                      {rev.text}
                    </p>
                  </article>
                ))
              )}

              {reviewsQuery.data && reviewsQuery.data.pagination.totalPages > 1 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={reviewsPage <= 1}
                    onClick={() => setReviewsPage((p) => Math.max(1, p - 1))}
                    className="rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 py-1 text-xs font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={reviewsPage >= reviewsQuery.data.pagination.totalPages}
                    onClick={() => setReviewsPage((p) => p + 1)}
                    className="rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 py-1 text-xs font-semibold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="h-fit space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-5"
          >
            <h3 className="text-base font-bold text-[var(--color-text)]">Write a Review</h3>
            <div>
              <label htmlFor="review-rating" className="block text-xs font-semibold text-[var(--color-text)]">
                Rating
              </label>
              <select
                id="review-rating"
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
              >
                <option value={5}>5 — Excellent</option>
                <option value={4}>4 — Good</option>
                <option value={3}>3 — Average</option>
                <option value={2}>2 — Fair</option>
                <option value={1}>1 — Poor</option>
              </select>
            </div>

            <div>
              <label htmlFor="review-name" className="block text-xs font-semibold text-[var(--color-text)]">
                Your Name
              </label>
              <input
                id="review-name"
                type="text"
                required
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="review-text" className="block text-xs font-semibold text-[var(--color-text)]">
                Review
              </label>
              <textarea
                id="review-text"
                required
                rows={3}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
              />
            </div>

            <TurnstileWidget token={turnstileToken} onToken={setTurnstileToken} />

            {reviewFeedback && (
              <div
                role={reviewFeedback.type === 'error' ? 'alert' : 'status'}
                className={`rounded-[var(--radius-md)] p-3 text-xs font-medium ${
                  reviewFeedback.type === 'success'
                    ? 'bg-[var(--color-success-bg)] text-[var(--color-success)]'
                    : 'bg-[var(--color-danger-bg)] text-[var(--color-danger)]'
                }`}
              >
                {reviewFeedback.message}
              </div>
            )}

            <button
              type="submit"
              disabled={reviewSubmitting}
              className="w-full rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
            >
              {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </section>

      {/* Related products */}
      {product.related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-14 border-t border-[var(--color-border)] pt-10">
          <h2 id="related-heading" className="text-xl font-bold text-[var(--color-text)]">
            You may also like
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {product.related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
