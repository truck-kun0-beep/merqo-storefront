import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { storeApi } from './client';
import type { ProductQueryParams } from './schemas';

export const queryKeys = {
  config: ['store', 'config'] as const,
  home: ['store', 'home'] as const,
  collections: ['store', 'collections'] as const,
  collection: (slug: string, params: ProductQueryParams) =>
    ['store', 'collection', slug, params] as const,
  products: (params: ProductQueryParams) => ['store', 'products', params] as const,
  product: (slug: string) => ['store', 'product', slug] as const,
  reviews: (slug: string, page: number) => ['store', 'reviews', slug, page] as const,
  suggest: (q: string) => ['store', 'suggest', q] as const,
  track: (orderNumber: string, phone: string) => ['store', 'track', orderNumber, phone] as const,
};

export function useStoreConfig() {
  return useQuery({
    queryKey: queryKeys.config,
    queryFn: () => storeApi.getConfig(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useHome() {
  return useQuery({
    queryKey: queryKeys.home,
    queryFn: () => storeApi.getHome(),
    staleTime: 60 * 1000,
  });
}

export function useCollections() {
  return useQuery({
    queryKey: queryKeys.collections,
    queryFn: () => storeApi.getCollections(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useProducts(params: ProductQueryParams) {
  return useQuery({
    queryKey: queryKeys.products(params),
    queryFn: () => storeApi.getProducts(params),
    placeholderData: keepPreviousData,
  });
}

export function useCollection(slug: string, params: ProductQueryParams) {
  return useQuery({
    queryKey: queryKeys.collection(slug, params),
    queryFn: () => storeApi.getCollection(slug, params),
    enabled: Boolean(slug),
    placeholderData: keepPreviousData,
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: queryKeys.product(slug),
    queryFn: () => storeApi.getProduct(slug),
    enabled: Boolean(slug),
  });
}

export function useSearchSuggest(q: string) {
  const trimmed = q.trim();
  return useQuery({
    queryKey: queryKeys.suggest(trimmed),
    queryFn: () => storeApi.searchSuggest(trimmed),
    enabled: trimmed.length >= 2,
    staleTime: 30 * 1000,
  });
}

export function useProductReviews(slug: string, page: number) {
  return useQuery({
    queryKey: queryKeys.reviews(slug, page),
    queryFn: () => storeApi.getProductReviews(slug, page),
    enabled: Boolean(slug),
  });
}

export function useOrderTrack(orderNumber: string, phone: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.track(orderNumber, phone),
    queryFn: () => storeApi.trackOrder(orderNumber, phone),
    enabled: enabled && Boolean(orderNumber.trim()) && Boolean(phone.trim()),
    retry: false,
  });
}
