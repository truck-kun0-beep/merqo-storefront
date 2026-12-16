import { z } from 'zod';

export const ImageAssetSchema = z.object({
  url: z.string(),
  thumbUrl: z.string(),
});

export const ProductBadgeSchema = z.enum(['SALE', 'SOLD_OUT', 'LOW_STOCK', 'NEW']);
export const AvailabilitySchema = z.enum(['IN_STOCK', 'LOW_STOCK', 'SOLD_OUT']);
export const LinkTypeSchema = z.enum(['COLLECTION', 'PRODUCT', 'URL']);
export const OrderStatusSchema = z.enum([
  'RECEIVED',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
]);

export const ProductCardSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  image: ImageAssetSchema,
  priceFrom: z.number(),
  compareAtPriceFrom: z.number().nullable(),
  discountPercent: z.number().nullable(),
  badges: z.array(ProductBadgeSchema),
  category: z.object({
    name: z.string(),
    slug: z.string(),
  }),
});

export const DeliveryOptionSchema = z.object({
  code: z.string(),
  label: z.string(),
  fee: z.number(),
  estimatedDays: z.string(),
  description: z.string(),
});

export const AdvanceRuleSchema = z.object({
  type: z.enum(['NONE', 'FIXED_AMOUNT', 'PERCENT']),
  value: z.number(),
});

export const PaymentMethodSchema = z.object({
  code: z.enum(['COD', 'BKASH', 'NAGAD']),
  label: z.string(),
  instructions: z.string(),
  accountNumber: z.string().nullable(),
  requiresReference: z.boolean(),
  advanceRule: AdvanceRuleSchema,
});

export const StoreConfigSchema = z.object({
  name: z.string(),
  logo: ImageAssetSchema,
  contact: z.object({
    phone: z.string(),
    address: z.string(),
    email: z.string(),
  }),
  social: z.object({
    facebook: z.string().nullable().optional(),
    instagram: z.string().nullable().optional(),
    youtube: z.string().nullable().optional(),
    tiktok: z.string().nullable().optional(),
  }),
  announcements: z.array(z.string()),
  navigation: z.array(
    z.object({
      label: z.string(),
      type: z.enum(['COLLECTION', 'PAGE']),
      target: z.string(),
    }),
  ),
  theme: z.object({
    primaryColor: z.string(),
    accentColor: z.string(),
  }),
  currency: z.literal('BDT'),
  deliveryOptions: z.array(DeliveryOptionSchema),
  paymentMethods: z.array(PaymentMethodSchema),
  policies: z.object({
    shipping: z.string(),
    returns: z.string(),
  }),
  checkout: z.object({
    requireEmail: z.boolean(),
    districts: z.array(z.string()),
  }),
});

export const HomeResponseSchema = z.object({
  heroSlides: z.array(
    z.object({
      id: z.string(),
      imageUrl: z.string(),
      mobileImageUrl: z.string(),
      title: z.string(),
      subtitle: z.string(),
      linkType: LinkTypeSchema,
      linkTarget: z.string(),
    }),
  ),
  categoryTiles: z.array(
    z.object({
      name: z.string(),
      slug: z.string(),
      imageUrl: z.string(),
    }),
  ),
  sections: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      slug: z.string(),
      type: z.enum(['MANUAL', 'ON_SALE', 'NEW_ARRIVALS']),
      products: z.array(ProductCardSchema).max(12),
    }),
  ),
  banners: z.array(
    z.object({
      imageUrl: z.string(),
      title: z.string(),
      linkType: LinkTypeSchema,
      linkTarget: z.string(),
    }),
  ),
});

export const PaginationSchema = z.object({
  page: z.number(),
  pageSize: z.number(),
  totalItems: z.number(),
  totalPages: z.number(),
});

export const FacetsSchema = z.object({
  sizes: z.array(z.object({ value: z.string(), count: z.number() })),
  priceRange: z.object({ min: z.number(), max: z.number() }),
  categories: z.array(z.object({ slug: z.string(), name: z.string(), count: z.number() })),
  brands: z.array(z.object({ name: z.string(), count: z.number() })),
});

export const ProductsListResponseSchema = z.object({
  items: z.array(ProductCardSchema),
  pagination: PaginationSchema,
  facets: FacetsSchema,
});

export const CollectionSummarySchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  image: ImageAssetSchema,
  productCount: z.number(),
});

export const CollectionsListResponseSchema = z.object({
  items: z.array(CollectionSummarySchema),
});

export const CollectionDetailResponseSchema = z.object({
  collection: z.object({
    slug: z.string(),
    name: z.string(),
    description: z.string(),
    image: ImageAssetSchema,
  }),
  items: z.array(ProductCardSchema),
  pagination: PaginationSchema,
  facets: FacetsSchema,
});

export const ProductVariantSchema = z.object({
  id: z.string(),
  sku: z.string(),
  size: z.string(),
  color: z.string(),
  price: z.number(),
  compareAtPrice: z.number().nullable(),
  discountPercent: z.number().nullable(),
  availability: AvailabilitySchema,
  maxQuantity: z.number().int().min(0).max(10),
});

export const SizeChartSchema = z.object({
  title: z.string(),
  columns: z.array(z.string()),
  rows: z.array(z.array(z.string())),
});

export const ProductDetailSchema = ProductCardSchema.extend({
  brand: z.string(),
  description: z.string(),
  images: z.array(ImageAssetSchema),
  variants: z.array(ProductVariantSchema),
  sizeChart: SizeChartSchema.nullable(),
  related: z.array(ProductCardSchema),
  reviewSummary: z.object({
    average: z.number(),
    count: z.number(),
  }),
});

export const SearchSuggestResponseSchema = z.object({
  items: z
    .array(
      z.object({
        name: z.string(),
        slug: z.string(),
        image: ImageAssetSchema,
        price: z.number(),
      }),
    )
    .max(8),
});

export const ReviewItemSchema = z.object({
  id: z.string(),
  rating: z.number().int().min(1).max(5),
  name: z.string(),
  text: z.string(),
  createdAt: z.string(),
});

export const ReviewsListResponseSchema = z.object({
  summary: z.object({
    average: z.number(),
    count: z.number(),
  }),
  items: z.array(ReviewItemSchema),
  pagination: PaginationSchema,
});

export const SubmitReviewResponseSchema = z.object({
  status: z.literal('PENDING_APPROVAL'),
  message: z.string(),
});

export const CartQuoteLineSchema = z.object({
  variantId: z.string(),
  productId: z.string(),
  productSlug: z.string(),
  name: z.string(),
  size: z.string(),
  color: z.string(),
  sku: z.string(),
  image: ImageAssetSchema,
  requestedQuantity: z.number().int().min(1),
  quantity: z.number().int().min(0),
  price: z.number(),
  compareAtPrice: z.number().nullable(),
  lineTotal: z.number(),
  availability: AvailabilitySchema,
  maxQuantity: z.number().int().min(0).max(10),
});

export const CartQuoteIssueSchema = z.object({
  code: z.enum(['OUT_OF_STOCK', 'QUANTITY_REDUCED', 'PRICE_CHANGED']),
  variantId: z.string(),
  message: z.string(),
  previousQuantity: z.number().optional(),
  newQuantity: z.number().optional(),
  previousPrice: z.number().optional(),
  newPrice: z.number().optional(),
});

export const CartQuoteResponseSchema = z.object({
  lines: z.array(CartQuoteLineSchema),
  subtotal: z.number(),
  discountTotal: z.number(),
  deliveryCode: z.string(),
  deliveryFee: z.number(),
  total: z.number(),
  issues: z.array(CartQuoteIssueSchema),
});

export const CheckoutResponseSchema = z.object({
  orderNumber: z.string(),
  trackingKey: z.string(),
  totals: z.object({
    subtotal: z.number(),
    discountTotal: z.number(),
    deliveryFee: z.number(),
    total: z.number(),
    advancePaid: z.number(),
    dueOnDelivery: z.number(),
  }),
  nextSteps: z.array(z.string()),
});

export const OrderTrackResponseSchema = z.object({
  orderNumber: z.string(),
  status: OrderStatusSchema,
  timeline: z.array(
    z.object({
      status: OrderStatusSchema,
      at: z.string(),
    }),
  ),
  courier: z.string().nullable(),
  trackingCode: z.string().nullable(),
  items: z.array(
    z.object({
      name: z.string(),
      size: z.string(),
      quantity: z.number().int().min(1),
    }),
  ),
  total: z.number(),
});

export const ProblemJsonSchema = z.object({
  type: z.string().optional(),
  title: z.string().optional(),
  status: z.number(),
  detail: z.string().optional(),
  instance: z.string().optional(),
  errorCode: z.string(),
  message: z.string(),
  lines: z
    .array(
      z.object({
        variantId: z.string(),
        name: z.string(),
        size: z.string(),
        requestedQuantity: z.number(),
        availableQuantity: z.number(),
      }),
    )
    .optional(),
  quote: CartQuoteResponseSchema.optional(),
});

export type ImageAsset = z.infer<typeof ImageAssetSchema>;
export type ProductBadge = z.infer<typeof ProductBadgeSchema>;
export type Availability = z.infer<typeof AvailabilitySchema>;
export type ProductCard = z.infer<typeof ProductCardSchema>;
export type DeliveryOption = z.infer<typeof DeliveryOptionSchema>;
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;
export type StoreConfig = z.infer<typeof StoreConfigSchema>;
export type HomeResponse = z.infer<typeof HomeResponseSchema>;
export type Pagination = z.infer<typeof PaginationSchema>;
export type Facets = z.infer<typeof FacetsSchema>;
export type ProductsListResponse = z.infer<typeof ProductsListResponseSchema>;
export type CollectionSummary = z.infer<typeof CollectionSummarySchema>;
export type CollectionsListResponse = z.infer<typeof CollectionsListResponseSchema>;
export type CollectionDetailResponse = z.infer<typeof CollectionDetailResponseSchema>;
export type ProductVariant = z.infer<typeof ProductVariantSchema>;
export type SizeChart = z.infer<typeof SizeChartSchema>;
export type ProductDetail = z.infer<typeof ProductDetailSchema>;
export type SearchSuggestResponse = z.infer<typeof SearchSuggestResponseSchema>;
export type ReviewItem = z.infer<typeof ReviewItemSchema>;
export type ReviewsListResponse = z.infer<typeof ReviewsListResponseSchema>;
export type SubmitReviewResponse = z.infer<typeof SubmitReviewResponseSchema>;
export type CartQuoteLine = z.infer<typeof CartQuoteLineSchema>;
export type CartQuoteIssue = z.infer<typeof CartQuoteIssueSchema>;
export type CartQuoteResponse = z.infer<typeof CartQuoteResponseSchema>;
export type CheckoutResponse = z.infer<typeof CheckoutResponseSchema>;
export type OrderTrackResponse = z.infer<typeof OrderTrackResponseSchema>;
export type ProblemJson = z.infer<typeof ProblemJsonSchema>;

export interface ProductQueryParams {
  q?: string;
  category?: string;
  brand?: string;
  section?: string;
  size?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  onSale?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'name';
  page?: number;
  pageSize?: number;
}

export interface CartQuoteRequest {
  items: Array<{ variantId: string; quantity: number }>;
  deliveryCode: string;
}

export interface CheckoutRequest {
  items: Array<{ variantId: string; quantity: number }>;
  customer: {
    name: string;
    phone: string;
    email?: string;
  };
  address: {
    line: string;
    district: string;
    area?: string;
  };
  deliveryCode: string;
  paymentMethod: 'COD' | 'BKASH' | 'NAGAD';
  advance?: {
    method: 'BKASH' | 'NAGAD';
    reference: string;
  };
  note?: string;
  idempotencyKey: string;
  turnstileToken: string;
}

export interface SubmitReviewRequest {
  rating: number;
  name: string;
  text: string;
  turnstileToken: string;
}
