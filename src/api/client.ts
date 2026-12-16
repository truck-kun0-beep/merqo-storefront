import type { ZodType } from 'zod';
import {
  CartQuoteResponseSchema,
  CheckoutResponseSchema,
  CollectionDetailResponseSchema,
  CollectionsListResponseSchema,
  HomeResponseSchema,
  OrderTrackResponseSchema,
  ProblemJsonSchema,
  ProductDetailSchema,
  ProductsListResponseSchema,
  ReviewsListResponseSchema,
  SearchSuggestResponseSchema,
  StoreConfigSchema,
  SubmitReviewResponseSchema,
  type CartQuoteRequest,
  type CartQuoteResponse,
  type CheckoutRequest,
  type CheckoutResponse,
  type CollectionDetailResponse,
  type CollectionsListResponse,
  type HomeResponse,
  type OrderTrackResponse,
  type ProblemJson,
  type ProductDetail,
  type ProductQueryParams,
  type ProductsListResponse,
  type ReviewsListResponse,
  type SearchSuggestResponse,
  type StoreConfig,
  type SubmitReviewRequest,
  type SubmitReviewResponse,
} from './schemas';

export class StoreApiError extends Error {
  readonly status: number;
  readonly errorCode: string;
  readonly problem?: ProblemJson;
  readonly isContractError: boolean;

  constructor(options: {
    message: string;
    status: number;
    errorCode: string;
    problem?: ProblemJson;
    isContractError?: boolean;
  }) {
    super(options.message);
    this.name = 'StoreApiError';
    this.status = options.status;
    this.errorCode = options.errorCode;
    this.problem = options.problem;
    this.isContractError = Boolean(options.isContractError);
  }
}

export function getStoreEnv(): { apiBase: string; storeSlug: string } {
  const apiBase = (import.meta.env.VITE_STORE_API_BASE ?? '').replace(/\/+$/, '');
  const storeSlug = (import.meta.env.VITE_STORE_SLUG ?? 'kicks-dhaka').trim() || 'kicks-dhaka';
  return { apiBase, storeSlug };
}

function buildQueryString(params: Record<string, string | number | boolean | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

function validateResponse<T>(schema: ZodType<T>, raw: unknown): T {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new StoreApiError({
      message: 'We received an unexpected response from the store server. Please try again shortly.',
      status: 502,
      errorCode: 'INVALID_RESPONSE',
      isContractError: true,
    });
  }
  return parsed.data;
}

async function request<T>(
  method: 'GET' | 'POST',
  path: string,
  schema: ZodType<T>,
  body?: unknown,
): Promise<T> {
  if (import.meta.env.DEV && import.meta.env.VITE_STORE_MOCKS === '1') {
    const { handleMockRequest } = await import('../mocks/handler');
    const mockResult = await handleMockRequest(method, path, body);
    return validateResponse(schema, mockResult);
  }

  const { apiBase, storeSlug } = getStoreEnv();
  const url = `${apiBase}/store/v1/${encodeURIComponent(storeSlug)}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new StoreApiError({
      message: 'Unable to reach the store right now. Please check your connection and try again.',
      status: 0,
      errorCode: 'NETWORK_ERROR',
    });
  }

  let json: unknown = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('json')) {
    try {
      json = await response.json();
    } catch {
      json = null;
    }
  }

  if (!response.ok) {
    const parsedProblem = ProblemJsonSchema.safeParse(json);
    if (parsedProblem.success) {
      throw new StoreApiError({
        message: parsedProblem.data.message,
        status: parsedProblem.data.status,
        errorCode: parsedProblem.data.errorCode,
        problem: parsedProblem.data,
      });
    }
    throw new StoreApiError({
      message: `Request failed with status ${response.status}.`,
      status: response.status,
      errorCode: response.status === 429 ? 'RATE_LIMITED' : 'HTTP_ERROR',
    });
  }

  return validateResponse(schema, json);
}

function productParamsToQuery(params: ProductQueryParams = {}): string {
  return buildQueryString({
    q: params.q,
    category: params.category,
    brand: params.brand,
    section: params.section,
    size: params.size,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    inStock: params.inStock ? 'true' : undefined,
    onSale: params.onSale ? 'true' : undefined,
    sort: params.sort,
    page: params.page,
    pageSize: params.pageSize,
  });
}

export const storeApi = {
  getConfig(): Promise<StoreConfig> {
    return request('GET', '/config', StoreConfigSchema);
  },

  getHome(): Promise<HomeResponse> {
    return request('GET', '/home', HomeResponseSchema);
  },

  getProducts(params: ProductQueryParams = {}): Promise<ProductsListResponse> {
    return request('GET', `/products${productParamsToQuery(params)}`, ProductsListResponseSchema);
  },

  getCollections(): Promise<CollectionsListResponse> {
    return request('GET', '/collections', CollectionsListResponseSchema);
  },

  getCollection(slug: string, params: ProductQueryParams = {}): Promise<CollectionDetailResponse> {
    return request(
      'GET',
      `/collections/${encodeURIComponent(slug)}${productParamsToQuery(params)}`,
      CollectionDetailResponseSchema,
    );
  },

  getProduct(slug: string): Promise<ProductDetail> {
    return request('GET', `/products/${encodeURIComponent(slug)}`, ProductDetailSchema);
  },

  searchSuggest(q: string): Promise<SearchSuggestResponse> {
    return request('GET', `/search/suggest${buildQueryString({ q })}`, SearchSuggestResponseSchema);
  },

  getProductReviews(slug: string, page = 1): Promise<ReviewsListResponse> {
    return request(
      'GET',
      `/products/${encodeURIComponent(slug)}/reviews${buildQueryString({ page })}`,
      ReviewsListResponseSchema,
    );
  },

  submitProductReview(slug: string, payload: SubmitReviewRequest): Promise<SubmitReviewResponse> {
    return request('POST', `/products/${encodeURIComponent(slug)}/reviews`, SubmitReviewResponseSchema, payload);
  },

  quoteCart(payload: CartQuoteRequest): Promise<CartQuoteResponse> {
    return request('POST', '/cart/quote', CartQuoteResponseSchema, payload);
  },

  checkout(payload: CheckoutRequest): Promise<CheckoutResponse> {
    return request('POST', '/checkout', CheckoutResponseSchema, payload);
  },

  trackOrder(orderNumber: string, phone: string): Promise<OrderTrackResponse> {
    return request(
      'GET',
      `/orders/track${buildQueryString({ orderNumber, phone })}`,
      OrderTrackResponseSchema,
    );
  },
};
