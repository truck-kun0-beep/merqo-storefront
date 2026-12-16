import { useParams, useSearchParams } from 'react-router-dom';
import { useCollection } from '../api/queries';
import { CatalogView } from '../components/CatalogView';
import { parseCatalogSearchParams } from '../lib/catalogQuery';

export function CollectionPage() {
  const { slug = '' } = useParams();
  const [searchParams] = useSearchParams();
  const params = parseCatalogSearchParams(searchParams);
  const query = useCollection(slug, params);

  const title = query.data?.collection.name ?? (slug ? slug.replace(/-/g, ' ') : 'Collection');

  return (
    <CatalogView
      title={title}
      description={query.data?.collection.description}
      items={query.data?.items ?? []}
      pagination={query.data?.pagination}
      facets={query.data?.facets}
      isLoading={query.isLoading}
      isError={query.isError}
      errorMessage={query.error instanceof Error ? query.error.message : undefined}
      onRetry={() => void query.refetch()}
    />
  );
}
