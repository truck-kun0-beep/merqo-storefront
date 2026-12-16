import { StoreApiError } from '../api/client';
import type {
  CartQuoteIssue,
  CartQuoteLine,
  CartQuoteRequest,
  CartQuoteResponse,
  CheckoutRequest,
  CheckoutResponse,
  OrderTrackResponse,
  ProblemJson,
  ProductCard,
  ProductDetail,
  ProductVariant,
  ReviewItem,
  SubmitReviewRequest,
} from '../api/schemas';
import { calculateAdvanceAmount, isValidBdPhone } from '../lib/format';
import {
  INITIAL_ORDERS,
  INITIAL_REVIEWS_BY_SLUG,
  MOCK_COLLECTIONS,
  MOCK_CONFIG,
  MOCK_HOME,
  MOCK_PRODUCTS,
  toProductCard,
  type MockProductRecord,
} from './data';

export interface MockSimulationState {
  delayMs: number;
  forceRateLimit: boolean;
  forceOutOfStock: boolean;
  forcePriceChanged: boolean;
  priceOverrides: Record<string, number>;
}

const DEFAULT_SIM: MockSimulationState = {
  delayMs: 80,
  forceRateLimit: false,
  forceOutOfStock: false,
  forcePriceChanged: false,
  priceOverrides: {},
};

let simState: MockSimulationState = { ...DEFAULT_SIM };

const idempotencyStore = new Map<string, CheckoutResponse>();
const ordersStore: Array<{ order: OrderTrackResponse; phone: string }> = [...INITIAL_ORDERS];
const reviewsStore = new Map<string, ReviewItem[]>(
  Object.entries(INITIAL_REVIEWS_BY_SLUG).map(([k, v]) => [k, [...v]]),
);
let orderSequence = 1043;

export function setMockSimulation(patch: Partial<MockSimulationState>): void {
  simState = { ...simState, ...patch };
}

export function resetMockState(): void {
  simState = { ...DEFAULT_SIM, priceOverrides: {} };
  idempotencyStore.clear();
  ordersStore.length = 0;
  ordersStore.push(...INITIAL_ORDERS);
  reviewsStore.clear();
  for (const [k, v] of Object.entries(INITIAL_REVIEWS_BY_SLUG)) {
    reviewsStore.set(k, [...v]);
  }
  orderSequence = 1043;
}

function problemError(problem: ProblemJson): never {
  throw new StoreApiError({
    message: problem.message,
    status: problem.status,
    errorCode: problem.errorCode,
    problem,
  });
}

async function maybeDelay(extraMs = 0): Promise<void> {
  const total = simState.delayMs + extraMs;
  if (total > 0) {
    await new Promise((resolve) => setTimeout(resolve, total));
  }
}

function findVariant(variantId: string): { record: MockProductRecord; variant: ProductVariant } | null {
  for (const record of MOCK_PRODUCTS) {
    const variant = record.detail.variants.find((v) => v.id === variantId);
    if (variant) {
      return { record, variant };
    }
  }
  return null;
}

function filterAndPaginateProducts(
  records: MockProductRecord[],
  searchParams: URLSearchParams,
  fixedCategory?: string,
) {
  const q = (searchParams.get('q') ?? '').trim().toLowerCase();
  const category = fixedCategory ?? (searchParams.get('category') ?? '').trim().toLowerCase();
  const brand = (searchParams.get('brand') ?? '').trim().toLowerCase();
  const section = (searchParams.get('section') ?? '').trim().toLowerCase();
  const size = (searchParams.get('size') ?? '').trim();
  const minPriceRaw = searchParams.get('minPrice');
  const maxPriceRaw = searchParams.get('maxPrice');
  const minPrice = minPriceRaw !== null && minPriceRaw !== '' ? Number(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw !== null && maxPriceRaw !== '' ? Number(maxPriceRaw) : undefined;
  const inStock = searchParams.get('inStock') === 'true';
  const onSale = searchParams.get('onSale') === 'true';
  const sort = searchParams.get('sort') ?? 'newest';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);
  const pageSize = Math.max(1, Math.min(48, Number(searchParams.get('pageSize') ?? '12') || 12));

  // Pre-filter by collection/section/search for facets
  const baseScoped = records.filter((rec) => {
    const d = rec.detail;
    if (category) {
      if (category === 'on-sale') {
        if (d.discountPercent === null) return false;
      } else if (category === 'new-arrivals' || category === 'featured-picks') {
        if (!rec.sections.includes(category)) return false;
      } else if (d.category.slug.toLowerCase() !== category) {
        return false;
      }
    }
    if (section && !rec.sections.includes(section)) {
      return false;
    }
    if (q) {
      const hay = `${d.name} ${d.brand} ${d.category.name} ${d.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  // Compute facets from scoped pool
  const sizeCounts = new Map<string, number>();
  const categoryCounts = new Map<string, { slug: string; name: string; count: number }>();
  const brandCounts = new Map<string, number>();
  let minRange = Infinity;
  let maxRange = 0;

  for (const rec of baseScoped) {
    const d = rec.detail;
    minRange = Math.min(minRange, d.priceFrom);
    maxRange = Math.max(maxRange, d.priceFrom);

    const catEntry = categoryCounts.get(d.category.slug) ?? {
      slug: d.category.slug,
      name: d.category.name,
      count: 0,
    };
    catEntry.count += 1;
    categoryCounts.set(d.category.slug, catEntry);

    brandCounts.set(d.brand, (brandCounts.get(d.brand) ?? 0) + 1);

    const seenSizes = new Set<string>();
    for (const v of d.variants) {
      if (v.availability !== 'SOLD_OUT' && !seenSizes.has(v.size)) {
        seenSizes.add(v.size);
        sizeCounts.set(v.size, (sizeCounts.get(v.size) ?? 0) + 1);
      }
    }
  }

  // Apply attribute filters
  const filtered = baseScoped.filter((rec) => {
    const d = rec.detail;
    if (brand && d.brand.toLowerCase() !== brand) return false;
    if (size && !d.variants.some((v) => v.size === size && v.availability !== 'SOLD_OUT')) return false;
    if (minPrice !== undefined && !Number.isNaN(minPrice) && d.priceFrom < minPrice) return false;
    if (maxPrice !== undefined && !Number.isNaN(maxPrice) && d.priceFrom > maxPrice) return false;
    if (inStock && !d.variants.some((v) => v.availability !== 'SOLD_OUT')) return false;
    if (onSale && d.discountPercent === null) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'price_asc') return a.detail.priceFrom - b.detail.priceFrom;
    if (sort === 'price_desc') return b.detail.priceFrom - a.detail.priceFrom;
    if (sort === 'name') return a.detail.name.localeCompare(b.detail.name);
    return b.createdOrder - a.createdOrder;
  });

  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const items: ProductCard[] = sorted.slice(start, start + pageSize).map((r) => toProductCard(r.detail));

  return {
    items,
    pagination: {
      page: safePage,
      pageSize,
      totalItems,
      totalPages,
    },
    facets: {
      sizes: Array.from(sizeCounts.entries())
        .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
        .map(([value, count]) => ({ value, count })),
      priceRange: {
        min: Number.isFinite(minRange) ? minRange : 0,
        max: maxRange,
      },
      categories: Array.from(categoryCounts.values()),
      brands: Array.from(brandCounts.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({ name, count })),
    },
  };
}

function buildCartQuote(payload: CartQuoteRequest, forcePriceBump = false): CartQuoteResponse {
  const delivery =
    MOCK_CONFIG.deliveryOptions.find((d) => d.code === payload.deliveryCode) ??
    MOCK_CONFIG.deliveryOptions[0];

  const lines: CartQuoteLine[] = [];
  const issues: CartQuoteIssue[] = [];
  let subtotal = 0;
  let discountTotal = 0;

  for (const item of payload.items) {
    const found = findVariant(item.variantId);
    if (!found) {
      issues.push({
        code: 'OUT_OF_STOCK',
        variantId: item.variantId,
        message: 'Selected item is no longer available.',
      });
      continue;
    }

    const { record, variant } = found;
    const detail: ProductDetail = record.detail;
    const overridePrice = simState.priceOverrides[variant.id];
    const effectivePrice =
      overridePrice ?? (forcePriceBump || simState.forcePriceChanged ? variant.price + 100 : variant.price);

    if (effectivePrice !== variant.price) {
      issues.push({
        code: 'PRICE_CHANGED',
        variantId: variant.id,
        message: `${detail.name} (${variant.size}) price updated from ৳${variant.price} to ৳${effectivePrice}.`,
        previousPrice: variant.price,
        newPrice: effectivePrice,
      });
    }

    if (simState.forceOutOfStock || variant.availability === 'SOLD_OUT' || variant.maxQuantity === 0) {
      issues.push({
        code: 'OUT_OF_STOCK',
        variantId: variant.id,
        message: `${detail.name} (Size ${variant.size}) is currently out of stock.`,
      });
      lines.push({
        variantId: variant.id,
        productId: detail.id,
        productSlug: detail.slug,
        name: detail.name,
        size: variant.size,
        color: variant.color,
        sku: variant.sku,
        image: detail.image,
        requestedQuantity: item.quantity,
        quantity: 0,
        price: effectivePrice,
        compareAtPrice: variant.compareAtPrice,
        lineTotal: 0,
        availability: 'SOLD_OUT',
        maxQuantity: 0,
      });
      continue;
    }

    let finalQty = Math.max(1, item.quantity);
    if (finalQty > variant.maxQuantity) {
      issues.push({
        code: 'QUANTITY_REDUCED',
        variantId: variant.id,
        message: `${detail.name} (Size ${variant.size}) quantity reduced from ${finalQty} to ${variant.maxQuantity} due to limited stock.`,
        previousQuantity: finalQty,
        newQuantity: variant.maxQuantity,
      });
      finalQty = variant.maxQuantity;
    }

    const lineTotal = Math.round(effectivePrice * finalQty * 100) / 100;
    subtotal += lineTotal;
    if (variant.compareAtPrice && variant.compareAtPrice > effectivePrice) {
      discountTotal += Math.round((variant.compareAtPrice - effectivePrice) * finalQty * 100) / 100;
    }

    lines.push({
      variantId: variant.id,
      productId: detail.id,
      productSlug: detail.slug,
      name: detail.name,
      size: variant.size,
      color: variant.color,
      sku: variant.sku,
      image: detail.image,
      requestedQuantity: item.quantity,
      quantity: finalQty,
      price: effectivePrice,
      compareAtPrice: variant.compareAtPrice,
      lineTotal,
      availability: variant.availability,
      maxQuantity: variant.maxQuantity,
    });
  }

  const deliveryFee = lines.some((l) => l.quantity > 0) ? delivery.fee : 0;
  return {
    lines,
    subtotal,
    discountTotal,
    deliveryCode: delivery.code,
    deliveryFee,
    total: subtotal + deliveryFee,
    issues,
  };
}

export async function handleMockRequest(
  method: 'GET' | 'POST',
  rawPath: string,
  body?: unknown,
): Promise<unknown> {
  const url = new URL(rawPath, 'https://mock.merqo.local');
  const pathname = url.pathname;
  const searchParams = url.searchParams;

  const qVal = (searchParams.get('q') ?? '').trim().toLowerCase();
  const isSlowQuery = qVal === 'slow';
  await maybeDelay(isSlowQuery ? 900 : 0);

  if (simState.forceRateLimit || qVal === 'rate-limit') {
    problemError({
      status: 429,
      errorCode: 'RATE_LIMITED',
      message: 'Too many requests. Please wait a few seconds and try again.',
    });
  }

  if (method === 'GET' && pathname === '/config') {
    return MOCK_CONFIG;
  }

  if (method === 'GET' && pathname === '/home') {
    return MOCK_HOME;
  }

  if (method === 'GET' && pathname === '/products') {
    return filterAndPaginateProducts(MOCK_PRODUCTS, searchParams);
  }

  if (method === 'GET' && pathname === '/collections') {
    return { items: MOCK_COLLECTIONS };
  }

  const collectionMatch = pathname.match(/^\/collections\/([^/]+)$/);
  if (method === 'GET' && collectionMatch) {
    const slug = decodeURIComponent(collectionMatch[1]);
    const collection = MOCK_COLLECTIONS.find((c) => c.slug === slug);
    if (!collection) {
      problemError({
        status: 404,
        errorCode: 'NOT_FOUND',
        message: `Collection "${slug}" was not found.`,
      });
    }
    const listing = filterAndPaginateProducts(MOCK_PRODUCTS, searchParams, slug);
    return {
      collection: {
        slug: collection.slug,
        name: collection.name,
        description: collection.description,
        image: collection.image,
      },
      ...listing,
    };
  }

  const reviewsMatch = pathname.match(/^\/products\/([^/]+)\/reviews$/);
  if (reviewsMatch) {
    const slug = decodeURIComponent(reviewsMatch[1]);
    const record = MOCK_PRODUCTS.find((p) => p.detail.slug === slug);
    if (!record) {
      problemError({
        status: 404,
        errorCode: 'NOT_FOUND',
        message: 'Product not found.',
      });
    }
    if (method === 'GET') {
      const all = reviewsStore.get(slug) ?? [];
      const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);
      const pageSize = 5;
      const totalItems = all.length;
      const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
      const items = all.slice((page - 1) * pageSize, page * pageSize);
      return {
        summary: record.detail.reviewSummary,
        items,
        pagination: { page, pageSize, totalItems, totalPages },
      };
    }
    if (method === 'POST') {
      const req = body as SubmitReviewRequest;
      if (!req || req.rating < 1 || req.rating > 5 || !req.name?.trim() || !req.text?.trim()) {
        problemError({
          status: 422,
          errorCode: 'VALIDATION_ERROR',
          message: 'Please provide a rating (1-5), your name, and review text.',
        });
      }
      return {
        status: 'PENDING_APPROVAL' as const,
        message: 'Thank you! Your review has been submitted and is pending approval.',
      };
    }
  }

  const productMatch = pathname.match(/^\/products\/([^/]+)$/);
  if (method === 'GET' && productMatch) {
    const slug = decodeURIComponent(productMatch[1]);
    const record = MOCK_PRODUCTS.find((p) => p.detail.slug === slug);
    if (!record) {
      problemError({
        status: 404,
        errorCode: 'NOT_FOUND',
        message: `Product "${slug}" was not found.`,
      });
    }
    return record.detail;
  }

  if (method === 'GET' && pathname === '/search/suggest') {
    const q = qVal;
    if (!q) return { items: [] };
    const matches = MOCK_PRODUCTS.filter((p) => {
      const d = p.detail;
      return `${d.name} ${d.brand} ${d.category.name}`.toLowerCase().includes(q);
    })
      .slice(0, 8)
      .map((p) => ({
        name: p.detail.name,
        slug: p.detail.slug,
        image: p.detail.image,
        price: p.detail.priceFrom,
      }));
    return { items: matches };
  }

  if (method === 'POST' && pathname === '/cart/quote') {
    return buildCartQuote(body as CartQuoteRequest);
  }

  if (method === 'POST' && pathname === '/checkout') {
    const payload = body as CheckoutRequest;
    const note = payload.note ?? '';

    if (note.includes('SIMULATE_SLOW')) {
      await maybeDelay(900);
    }
    if (note.includes('SIMULATE_RATE_LIMIT')) {
      problemError({
        status: 429,
        errorCode: 'RATE_LIMITED',
        message: 'Too many checkout attempts. Please wait a moment and try again.',
      });
    }

    const existing = idempotencyStore.get(payload.idempotencyKey);
    if (existing) {
      return existing;
    }

    if (!isValidBdPhone(payload.customer.phone) || payload.customer.phone === '01000000000') {
      problemError({
        status: 422,
        errorCode: 'INVALID_PHONE',
        message: 'Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).',
      });
    }

    const payment = MOCK_CONFIG.paymentMethods.find((m) => m.code === payload.paymentMethod);
    if (!payment) {
      problemError({
        status: 422,
        errorCode: 'VALIDATION_ERROR',
        message: 'Selected payment method is invalid.',
      });
    }

    if (payment.requiresReference && !payload.advance?.reference?.trim()) {
      problemError({
        status: 422,
        errorCode: 'PAYMENT_REFERENCE_REQUIRED',
        message: `Transaction reference is required for ${payment.label}.`,
      });
    }

    if (note.includes('SIMULATE_OUT_OF_STOCK') || simState.forceOutOfStock) {
      const first = payload.items[0];
      const found = first ? findVariant(first.variantId) : null;
      problemError({
        status: 409,
        errorCode: 'OUT_OF_STOCK',
        message: 'One or more items in your cart are out of stock.',
        lines: [
          {
            variantId: first?.variantId ?? 'unknown',
            name: found?.record.detail.name ?? 'Requested item',
            size: found?.variant.size ?? '-',
            requestedQuantity: first?.quantity ?? 1,
            availableQuantity: 0,
          },
        ],
      });
    }

    if (note.includes('SIMULATE_PRICE_CHANGED') || simState.forcePriceChanged) {
      const freshQuote = buildCartQuote(
        { items: payload.items, deliveryCode: payload.deliveryCode },
        true,
      );
      problemError({
        status: 409,
        errorCode: 'PRICE_CHANGED',
        message: 'Prices or stock in your cart changed. Please review your updated quote.',
        quote: freshQuote,
      });
    }

    const quote = buildCartQuote({ items: payload.items, deliveryCode: payload.deliveryCode });
    const oosIssues = quote.issues.filter((i) => i.code === 'OUT_OF_STOCK');
    if (oosIssues.length > 0 || quote.lines.every((l) => l.quantity === 0)) {
      problemError({
        status: 409,
        errorCode: 'OUT_OF_STOCK',
        message: 'One or more items in your cart are out of stock.',
        lines: quote.lines
          .filter((l) => l.quantity === 0)
          .map((l) => ({
            variantId: l.variantId,
            name: l.name,
            size: l.size,
            requestedQuantity: l.requestedQuantity,
            availableQuantity: 0,
          })),
      });
    }

    const advancePaid = calculateAdvanceAmount(quote.total, payment.advanceRule);
    const dueOnDelivery = Math.max(0, Math.round((quote.total - advancePaid) * 100) / 100);
    const orderNumber = `MRQ-2026-${orderSequence++}`;
    const trackingKey = `trk_${Math.random().toString(36).slice(2, 10)}`;

    const response: CheckoutResponse = {
      orderNumber,
      trackingKey,
      totals: {
        subtotal: quote.subtotal,
        discountTotal: quote.discountTotal,
        deliveryFee: quote.deliveryFee,
        total: quote.total,
        advancePaid,
        dueOnDelivery,
      },
      nextSteps:
        payment.code === 'COD'
          ? [
              'Your order is received and queued for confirmation.',
              `Please keep ৳${dueOnDelivery.toLocaleString('en-US')} ready in cash on delivery.`,
            ]
          : [
              `We will verify your ${payment.label} reference (${payload.advance?.reference}) shortly.`,
              `Remaining ৳${dueOnDelivery.toLocaleString('en-US')} will be collected on delivery.`,
            ],
    };

    idempotencyStore.set(payload.idempotencyKey, response);
    ordersStore.unshift({
      phone: payload.customer.phone.trim(),
      order: {
        orderNumber,
        status: 'RECEIVED',
        timeline: [{ status: 'RECEIVED', at: new Date().toISOString() }],
        courier: null,
        trackingCode: null,
        items: quote.lines
          .filter((l) => l.quantity > 0)
          .map((l) => ({
            name: l.name,
            size: l.size,
            quantity: l.quantity,
          })),
        total: quote.total,
      },
    });

    return response;
  }

  if (method === 'GET' && pathname === '/orders/track') {
    const orderNumber = (searchParams.get('orderNumber') ?? '').trim().toUpperCase();
    const phone = (searchParams.get('phone') ?? '').trim();
    if (!orderNumber || !phone) {
      problemError({
        status: 422,
        errorCode: 'VALIDATION_ERROR',
        message: 'Both order number and phone number are required.',
      });
    }
    const found = ordersStore.find(
      (entry) => entry.order.orderNumber.toUpperCase() === orderNumber && entry.phone === phone,
    );
    if (!found) {
      problemError({
        status: 404,
        errorCode: 'NOT_FOUND',
        message: 'No matching order was found for that order number and phone.',
      });
    }
    return found.order;
  }

  problemError({
    status: 404,
    errorCode: 'NOT_FOUND',
    message: `Unknown store endpoint: ${method} ${pathname}`,
  });
}
