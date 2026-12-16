import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../api/queries';
import { CatalogView } from '../components/CatalogView';
import { parseCatalogSearchParams } from '../lib/catalogQuery';

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const params = parseCatalogSearchParams(searchParams);
  const query = useProducts(params);

  const title = params.q ? `Search results for “${params.q}”` : 'All Footwear';

  return (
    <CatalogView
      title={title}
      items={query.data?.items ?? []}
      pagination={query.data?.pagination}
      facets={query.data?.facets}
      isLoading={query.isLoading}
      isError={query.isError}
      errorMessage={query.error instanceof Error ? query.error.message : undefined}
      onRetry={() => void query.refetch()}
      showCategoryFilter
    />
  );
}
