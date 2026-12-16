import type { ProductQueryParams } from '../api/schemas';

export function parseCatalogSearchParams(
  searchParams: URLSearchParams,
): ProductQueryParams {
  const q = searchParams.get('q') ?? undefined;
  const category = searchParams.get('category') ?? undefined;
  const brand = searchParams.get('brand') ?? undefined;
  const section = searchParams.get('section') ?? undefined;
  const size = searchParams.get('size') ?? undefined;
  const minPriceRaw = searchParams.get('minPrice');
  const maxPriceRaw = searchParams.get('maxPrice');
  const minPrice = minPriceRaw ? Number(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : undefined;
  const inStock = searchParams.get('inStock') === 'true' ? true : undefined;
  const onSale = searchParams.get('onSale') === 'true' ? true : undefined;
  const sortRaw = searchParams.get('sort');
  const sort =
    sortRaw === 'newest' || sortRaw === 'price_asc' || sortRaw === 'price_desc' || sortRaw === 'name'
      ? sortRaw
      : 'newest';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  return {
    q,
    category,
    brand,
    section,
    size,
    minPrice: minPrice !== undefined && !Number.isNaN(minPrice) ? minPrice : undefined,
    maxPrice: maxPrice !== undefined && !Number.isNaN(maxPrice) ? maxPrice : undefined,
    inStock,
    onSale,
    sort,
    page,
    pageSize: 12,
  };
}
