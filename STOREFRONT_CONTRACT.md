# Merqo Storefront API Contract (`v1`)

Base path: `/store/v1/{storeSlug}`

## General Conventions

- **Authentication & Privacy**: Public read/write endpoints; no cookies, no customer login, no session tokens.
- **CORS**: Restricted by the Merqo backend to the storefront's configured allowed origins.
- **Rate Limiting**: All endpoints are rate-limited per IP / store. Exceeding limits returns `429 Too Many Requests` with RFC 7807 error code `RATE_LIMITED`.
- **Money**: All monetary amounts are JSON numbers with up to 2 decimal places in Bangladeshi Taka (`BDT`), e.g. `2490.00`. The server is authoritative for all prices, discounts, delivery fees, and totals.
- **Dates & Timestamps**: ISO-8601 UTC strings (e.g., `"2026-11-20T09:30:00Z"`).
- **Images**: Objects `{ "url": string, "thumbUrl": string }` or direct URL strings where specified below.
- **Plain Text**: Product descriptions and policies are plain text with `\n` line breaks. No HTML is allowed or rendered.

### Error Format (RFC 7807 Problem JSON)

All `4xx` and `5xx` errors return `Content-Type: application/problem+json`:

```json
{
  "type": "https://merqo.example/problems/out-of-stock",
  "title": "Some items are out of stock",
  "status": 409,
  "detail": "One or more requested variants do not have enough stock.",
  "instance": "/store/v1/kicks-dhaka/checkout",
  "errorCode": "OUT_OF_STOCK",
  "message": "One or more requested variants do not have enough stock.",
  "issues": []
}
```

Standard `errorCode` values:
- `OUT_OF_STOCK` (409) — includes `issues` / `lines` describing unavailable variant IDs and available quantities.
- `PRICE_CHANGED` (409) — includes `quote` with fresh server-priced cart quote.
- `INVALID_PHONE` (422) — phone does not match Bangladeshi mobile format `01XXXXXXXXX` (`^01[3-9]\d{8}$`).
- `PAYMENT_REFERENCE_REQUIRED` (422) — missing transaction reference for `BKASH` / `NAGAD`.
- `VALIDATION_ERROR` (400 / 422) — malformed request payload or field validation error.
- `NOT_FOUND` (404) — store, product, collection, or order not found.
- `RATE_LIMITED` (429) — too many requests; includes `Retry-After` header when applicable.

---

## Endpoints

### 1. `GET /config`

Returns store metadata, branding, navigation, delivery options, payment methods, policies, and checkout configuration.

```json
{
  "name": "Kicks Dhaka",
  "logo": {
    "url": "data:image/svg+xml;...",
    "thumbUrl": "data:image/svg+xml;..."
  },
  "contact": {
    "phone": "01711000111",
    "address": "House 14, Road 6, Dhanmondi, Dhaka 1205",
    "email": "support@kicksdhaka.example"
  },
  "social": {
    "facebook": "https://facebook.com/kicksdhaka",
    "instagram": "https://instagram.com/kicksdhaka",
    "youtube": "https://youtube.com/@kicksdhaka",
    "tiktok": "https://tiktok.com/@kicksdhaka"
  },
  "announcements": [
    "Free delivery on orders over ৳5,000 inside Dhaka",
    "New Monsoon Runner collection now live",
    "Same-day dispatch on confirmed orders before 3 PM"
  ],
  "navigation": [
    { "label": "Sneakers", "type": "COLLECTION", "target": "sneakers" },
    { "label": "Running", "type": "COLLECTION", "target": "running" },
    { "label": "Sandals", "type": "COLLECTION", "target": "sandals" },
    { "label": "Kids", "type": "COLLECTION", "target": "kids" },
    { "label": "Crocs", "type": "COLLECTION", "target": "crocs" },
    { "label": "Accessories", "type": "COLLECTION", "target": "accessories" },
    { "label": "Track Order", "type": "PAGE", "target": "/track" }
  ],
  "theme": {
    "primaryColor": "#111827",
    "accentColor": "#0f766e"
  },
  "currency": "BDT",
  "deliveryOptions": [
    {
      "code": "DHAKA_STANDARD",
      "label": "Inside Dhaka",
      "fee": 80.0,
      "estimatedDays": "1-2 business days",
      "description": "Home delivery across Dhaka Metro."
    },
    {
      "code": "OUTSIDE_DHAKA",
      "label": "Outside Dhaka",
      "fee": 150.0,
      "estimatedDays": "3-5 business days",
      "description": "Nationwide courier delivery to all 64 districts."
    }
  ],
  "paymentMethods": [
    {
      "code": "COD",
      "label": "Cash on Delivery",
      "instructions": "Pay in cash when your parcel arrives.",
      "accountNumber": null,
      "requiresReference": false,
      "advanceRule": { "type": "NONE", "value": 0 }
    },
    {
      "code": "BKASH",
      "label": "bKash",
      "instructions": "Send the advance payment via bKash Send Money and enter your TrxID below.",
      "accountNumber": "01711-000222",
      "requiresReference": true,
      "advanceRule": { "type": "FIXED_AMOUNT", "value": 200.0 }
    },
    {
      "code": "NAGAD",
      "label": "Nagad",
      "instructions": "Send 20% advance via Nagad Send Money and enter your reference ID below.",
      "accountNumber": "01811-000333",
      "requiresReference": true,
      "advanceRule": { "type": "PERCENT", "value": 20 }
    }
  ],
  "policies": {
    "shipping": "Orders placed before 3 PM ship the same business day.\nInside Dhaka arrives in 1-2 business days. Outside Dhaka arrives in 3-5 business days.",
    "returns": "Unused footwear in original box may be exchanged within 7 days of delivery.\nPlease contact support with your order number to initiate an exchange."
  },
  "checkout": {
    "requireEmail": false,
    "districts": ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna", "Barishal", "Rangpur", "Mymensingh"]
  }
}
```

---

### 2. `GET /home`

Returns homepage hero slides, category tiles, curated/automated product sections (up to 12 product cards each), and promotional banners.

#### Shared `ProductCard` shape

```json
{
  "id": "prod_01",
  "slug": "strider-knit-runner",
  "name": "Strider Knit Runner",
  "image": {
    "url": "data:image/svg+xml;...",
    "thumbUrl": "data:image/svg+xml;..."
  },
  "priceFrom": 3490.0,
  "compareAtPriceFrom": 4200.0,
  "discountPercent": 17,
  "badges": ["SALE", "NEW"],
  "category": { "name": "Running", "slug": "running" }
}
```

- `compareAtPriceFrom`: `number | null` (`null` when there is no discount).
- `discountPercent`: `number | null` (`null` when there is no discount).
- `badges`: array of `"SALE" | "SOLD_OUT" | "LOW_STOCK" | "NEW"`.

#### `GET /home` Response

```json
{
  "heroSlides": [
    {
      "id": "hero_1",
      "imageUrl": "data:image/svg+xml;...",
      "mobileImageUrl": "data:image/svg+xml;...",
      "title": "Built for Dhaka Streets",
      "subtitle": "Lightweight cushioned sneakers and daily runners.",
      "linkType": "COLLECTION",
      "linkTarget": "running"
    }
  ],
  "categoryTiles": [
    { "name": "Sneakers", "slug": "sneakers", "imageUrl": "data:image/svg+xml;..." }
  ],
  "sections": [
    {
      "id": "sec_new",
      "title": "New Arrivals",
      "slug": "new-arrivals",
      "type": "NEW_ARRIVALS",
      "products": [ /* up to 12 ProductCard */ ]
    }
  ],
  "banners": [
    {
      "imageUrl": "data:image/svg+xml;...",
      "title": "Mid-Season Clearance — Up to 30% Off",
      "linkType": "COLLECTION",
      "linkTarget": "on-sale"
    }
  ]
}
```

- `linkType`: `"COLLECTION" | "PRODUCT" | "URL"`.
- `section.type`: `"MANUAL" | "ON_SALE" | "NEW_ARRIVALS"`.

---

### 3. `GET /products`

Paginated product listing with filtering, sorting, and facets.

**Query Parameters:**
- `q`: search keyword (name, brand, category, SKU)
- `category`: category slug
- `brand`: brand slug or name
- `section`: section slug (`new-arrivals`, `on-sale`, `featured-picks`, etc.)
- `size`: variant size (e.g. `42`, `30`)
- `minPrice`: minimum `priceFrom` (number)
- `maxPrice`: maximum `priceFrom` (number)
- `inStock`: `"true" | "false"`
- `onSale`: `"true" | "false"`
- `sort`: `"newest" | "price_asc" | "price_desc" | "name"` (default `"newest"`)
- `page`: 1-based page number (default `1`)
- `size` vs `pageSize`: Note — `size` is used for the **variant size filter** (`size=42`), so pagination page size uses `limit` (or `pageSize`, default `12`) when `size` is already taken by footwear size, OR if `size` is numeric footwear size `limit` is used; to match the contract cleanly, the endpoint accepts `page` and `pageSize` (and treats `size` as footwear size filter, returning `pageSize` in pagination).

**Response:**

```json
{
  "items": [ /* ProductCard[] */ ],
  "pagination": {
    "page": 1,
    "pageSize": 12,
    "totalItems": 40,
    "totalPages": 4
  },
  "facets": {
    "sizes": [{ "value": "40", "count": 18 }],
    "priceRange": { "min": 650.0, "max": 6800.0 },
    "categories": [{ "slug": "sneakers", "name": "Sneakers", "count": 10 }],
    "brands": [{ "name": "Merqo Labs", "count": 14 }]
  }
}
```

---

### 4. `GET /collections` and `GET /collections/{slug}`

#### `GET /collections`

Returns list of collections:

```json
{
  "items": [
    {
      "slug": "sneakers",
      "name": "Sneakers",
      "description": "Everyday low-tops and retro court silhouettes.",
      "image": { "url": "...", "thumbUrl": "..." },
      "productCount": 10
    }
  ]
}
```

#### `GET /collections/{slug}`

Accepts the same filter/sort/pagination query parameters as `GET /products`.

```json
{
  "collection": {
    "slug": "sneakers",
    "name": "Sneakers",
    "description": "Everyday low-tops and retro court silhouettes.",
    "image": { "url": "...", "thumbUrl": "..." }
  },
  "items": [ /* ProductCard[] */ ],
  "pagination": {
    "page": 1,
    "pageSize": 12,
    "totalItems": 10,
    "totalPages": 1
  },
  "facets": {
    "sizes": [],
    "priceRange": { "min": 1800.0, "max": 5200.0 },
    "categories": [],
    "brands": []
  }
}
```

---

### 5. `GET /products/{slug}`

Returns full product details, variants, size chart, related products, and review summary.

```json
{
  "id": "prod_01",
  "slug": "strider-knit-runner",
  "name": "Strider Knit Runner",
  "image": { "url": "...", "thumbUrl": "..." },
  "priceFrom": 3490.0,
  "compareAtPriceFrom": 4200.0,
  "discountPercent": 17,
  "badges": ["SALE", "NEW"],
  "category": { "name": "Running", "slug": "running" },
  "brand": "Apex Stride",
  "description": "Breathable engineered knit upper.\nDual-density EVA midsole for city pavement.",
  "images": [
    { "url": "...", "thumbUrl": "..." }
  ],
  "variants": [
    {
      "id": "var_01_40",
      "sku": "STR-KNT-40",
      "size": "40",
      "color": "Slate",
      "price": 3490.0,
      "compareAtPrice": 4200.0,
      "discountPercent": 17,
      "availability": "IN_STOCK",
      "maxQuantity": 10
    }
  ],
  "sizeChart": {
    "title": "Adult Footwear Size Guide",
    "columns": ["EU", "UK", "US", "Foot Length (cm)"],
    "rows": [
      ["40", "6.5", "7.5", "25.0"],
      ["41", "7", "8", "25.7"]
    ]
  },
  "related": [ /* ProductCard[] */ ],
  "reviewSummary": {
    "average": 4.6,
    "count": 14
  }
}
```

- `variant.availability`: `"IN_STOCK" | "LOW_STOCK" | "SOLD_OUT"`.
- `variant.maxQuantity`: integer `0..10` (always capped at `10`).
- `sizeChart`: `SizeChart | null`.

---

### 6. `GET /search/suggest?q=`

Returns up to 8 lightweight search suggestions:

```json
{
  "items": [
    {
      "name": "Strider Knit Runner",
      "slug": "strider-knit-runner",
      "image": { "url": "...", "thumbUrl": "..." },
      "price": 3490.0
    }
  ]
}
```

---

### 7. `GET /products/{slug}/reviews?page=` and `POST /products/{slug}/reviews`

#### `GET /products/{slug}/reviews?page=1`

```json
{
  "summary": { "average": 4.6, "count": 14 },
  "items": [
    {
      "id": "rev_01",
      "rating": 5,
      "name": "Tanvir Ahmed",
      "text": "Very comfortable for daily walks and true to size.",
      "createdAt": "2026-11-20T10:15:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 5,
    "totalItems": 14,
    "totalPages": 3
  }
}
```

#### `POST /products/{slug}/reviews`

Request:
```json
{
  "rating": 5,
  "name": "Nadia Rahman",
  "text": "Great cushioning and fast delivery.",
  "turnstileToken": "mock-turnstile-token"
}
```

Response `202 Accepted`:
```json
{
  "status": "PENDING_APPROVAL",
  "message": "Thank you! Your review has been submitted and is pending approval."
}
```

---

### 8. `POST /cart/quote`

Server-side cart pricing, stock availability check, and delivery fee calculation.

Request:
```json
{
  "items": [
    { "variantId": "var_01_40", "quantity": 2 }
  ],
  "deliveryCode": "DHAKA_STANDARD"
}
```

Response `200 OK`:
```json
{
  "lines": [
    {
      "variantId": "var_01_40",
      "productId": "prod_01",
      "productSlug": "strider-knit-runner",
      "name": "Strider Knit Runner",
      "size": "40",
      "color": "Slate",
      "sku": "STR-KNT-40",
      "image": { "url": "...", "thumbUrl": "..." },
      "requestedQuantity": 2,
      "quantity": 2,
      "price": 3490.0,
      "compareAtPrice": 4200.0,
      "lineTotal": 6980.0,
      "availability": "IN_STOCK",
      "maxQuantity": 10
    }
  ],
  "subtotal": 6980.0,
  "discountTotal": 1420.0,
  "deliveryCode": "DHAKA_STANDARD",
  "deliveryFee": 80.0,
  "total": 7060.0,
  "issues": [
    {
      "code": "QUANTITY_REDUCED",
      "variantId": "var_02_42",
      "message": "Quantity reduced from 3 to 2 due to limited stock.",
      "previousQuantity": 3,
      "newQuantity": 2
    }
  ]
}
```

Issue `code` values: `"OUT_OF_STOCK" | "QUANTITY_REDUCED" | "PRICE_CHANGED"`.

---

### 9. `POST /checkout`

Creates an order. Server ignores any client-side prices and recalculates from authoritative catalog & delivery configuration. Supports idempotency via `idempotencyKey`.

Request:
```json
{
  "items": [
    { "variantId": "var_01_40", "quantity": 1 }
  ],
  "customer": {
    "name": "Rafiqul Islam",
    "phone": "01712345678",
    "email": "rafiq@example.com"
  },
  "address": {
    "line": "House 22, Road 4, Banani",
    "district": "Dhaka",
    "area": "Banani"
  },
  "deliveryCode": "DHAKA_STANDARD",
  "paymentMethod": "BKASH",
  "advance": {
    "method": "BKASH",
    "reference": "TRX9A8B7C6D"
  },
  "note": "Call before delivery",
  "idempotencyKey": "550e8400-e29b-41d4-a716-446655440000",
  "turnstileToken": "mock-turnstile-token"
}
```

Response `201 Created`:
```json
{
  "orderNumber": "MRQ-2026-1042",
  "trackingKey": "trk_9f82a1c4",
  "totals": {
    "subtotal": 3490.0,
    "discountTotal": 710.0,
    "deliveryFee": 80.0,
    "total": 3570.0,
    "advancePaid": 200.0,
    "dueOnDelivery": 3370.0
  },
  "nextSteps": [
    "We will verify your bKash advance payment within 30 minutes.",
    "You will receive an SMS update once your order is packed and dispatched."
  ]
}
```

Error responses:
- `409 OUT_OF_STOCK`: includes `lines` array of `{ variantId, name, size, requestedQuantity, availableQuantity }`.
- `409 PRICE_CHANGED`: includes `quote` (a fresh `POST /cart/quote` payload).
- `422 INVALID_PHONE`: phone must match `01XXXXXXXXX`.
- `422 PAYMENT_REFERENCE_REQUIRED`: when `paymentMethod` has `requiresReference: true` and `advance.reference` is blank.
- `429 RATE_LIMITED`: rate limit exceeded.

---

### 10. `GET /orders/track?orderNumber=&phone=`

Public order status lookup requiring both `orderNumber` and customer `phone`. Returns no personal customer contact/address PII.

Response `200 OK`:
```json
{
  "orderNumber": "MRQ-2026-1042",
  "status": "SHIPPED",
  "timeline": [
    { "status": "RECEIVED", "at": "2026-11-18T09:10:00Z" },
    { "status": "CONFIRMED", "at": "2026-11-18T11:00:00Z" },
    { "status": "PREPARING", "at": "2026-11-19T08:30:00Z" },
    { "status": "SHIPPED", "at": "2026-11-20T14:15:00Z" }
  ],
  "courier": "Steadfast Courier",
  "trackingCode": "SF-8829104",
  "items": [
    {
      "name": "Strider Knit Runner",
      "size": "40",
      "quantity": 1
    }
  ],
  "total": 3570.0
}
```

- `status`: `"RECEIVED" | "CONFIRMED" | "PREPARING" | "SHIPPED" | "DELIVERED" | "CANCELLED"`.
- `courier` and `trackingCode`: strings or `null` when not yet shipped.
