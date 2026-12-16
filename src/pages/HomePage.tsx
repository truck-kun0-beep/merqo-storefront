import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useHome } from '../api/queries';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/Skeleton';

function resolveLink(linkType: 'COLLECTION' | 'PRODUCT' | 'URL', target: string): string {
  if (linkType === 'COLLECTION') return `/collections/${target}`;
  if (linkType === 'PRODUCT') return `/products/${target}`;
  return target;
}

export function HomePage() {
  const { data: home, isLoading, isError, error, refetch } = useHome();
  const [slideIndex, setSlideIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const slides = home?.heroSlides ?? [];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[var(--container-max)] space-y-10 px-4 py-6">
        <div className="h-72 animate-pulse rounded-[var(--radius-xl)] bg-[var(--color-bg-muted)] sm:h-96" />
        <ProductGridSkeleton count={4} />
      </div>
    );
  }

  if (isError || !home) {
    return (
      <div className="mx-auto max-w-[var(--container-max)] px-4 py-12 text-center">
        <p className="text-sm font-semibold text-[var(--color-danger)]">
          {error instanceof Error ? error.message : 'Unable to load storefront homepage.'}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const activeSlide = slides[slideIndex % Math.max(1, slides.length)];

  return (
    <div className="space-y-12 pb-8">
      {activeSlide && (
        <section
          aria-label="Featured promotions"
          className="mx-auto max-w-[var(--container-max)] px-4 pt-4"
        >
          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || slides.length <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const diff = endX - touchStartX.current;
              if (Math.abs(diff) > 40) {
                setSlideIndex((prev) =>
                  diff > 0 ? (prev - 1 + slides.length) % slides.length : (prev + 1) % slides.length,
                );
              }
              touchStartX.current = null;
            }}
            className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-primary)]"
          >
            <Link to={resolveLink(activeSlide.linkType, activeSlide.linkTarget)} className="block">
              <picture>
                <source media="(max-width: 639px)" srcSet={activeSlide.mobileImageUrl} />
                <img
                  src={activeSlide.imageUrl}
                  alt={`${activeSlide.title} — ${activeSlide.subtitle}`}
                  className="h-64 w-full object-cover sm:h-96"
                />
              </picture>
            </Link>

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() => setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)}
                  className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-black/50 px-2.5 py-1.5 text-sm font-bold text-white hover:bg-black/70"
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-black/50 px-2.5 py-1.5 text-sm font-bold text-white hover:bg-black/70"
                >
                  ›
                </button>
                <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
                  {slides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      aria-label={`Go to slide ${idx + 1}`}
                      aria-current={idx === slideIndex ? 'true' : undefined}
                      onClick={() => setSlideIndex(idx)}
                      className={`h-2.5 rounded-full transition-all ${
                        idx === slideIndex ? 'w-6 bg-white' : 'w-2.5 bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {home.categoryTiles.length > 0 && (
        <section aria-labelledby="categories-heading" className="mx-auto max-w-[var(--container-max)] px-4">
          <div className="flex items-center justify-between">
            <h2 id="categories-heading" className="text-xl font-bold text-[var(--color-text)]">
              Shop by Category
            </h2>
            <Link to="/collections" className="text-sm font-semibold text-[var(--color-accent)] hover:underline">
              All collections
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {home.categoryTiles.map((tile) => (
              <Link
                key={tile.slug}
                to={`/collections/${tile.slug}`}
                className="group overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 text-center transition-shadow hover:shadow-[var(--shadow-sm)]"
              >
                <div className="aspect-square overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-bg-subtle)]">
                  <img
                    src={tile.imageUrl}
                    alt={tile.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">{tile.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {home.sections.map((section, idx) => (
        <div key={section.id} className="space-y-10">
          <section
            aria-labelledby={`section-${section.id}`}
            className="mx-auto max-w-[var(--container-max)] px-4"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 id={`section-${section.id}`} className="text-xl font-bold text-[var(--color-text)]">
                {section.title}
              </h2>
              <Link
                to={`/collections/${section.slug}`}
                className="text-sm font-semibold text-[var(--color-accent)] hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="mt-4 flex gap-4 overflow-x-auto pb-2 snap-x">
              {section.products.map((product) => (
                <div key={product.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%]">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </section>

          {home.banners[idx] && (
            <section className="mx-auto max-w-[var(--container-max)] px-4">
              <Link
                to={resolveLink(home.banners[idx].linkType, home.banners[idx].linkTarget)}
                className="block overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)]"
              >
                <img
                  src={home.banners[idx].imageUrl}
                  alt={home.banners[idx].title}
                  className="h-32 w-full object-cover sm:h-48"
                />
              </Link>
            </section>
          )}
        </div>
      ))}
    </div>
  );
}
