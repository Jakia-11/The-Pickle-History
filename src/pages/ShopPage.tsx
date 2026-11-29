import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../lib/api.ts';
import { Button } from '../components/Button.tsx';
import { EmptyState } from '../components/EmptyState.tsx';
import { FilterPanel, type ShopFilterState } from '../components/FilterPanel.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductCardSkeleton } from '../components/Skeleton.tsx';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');
  const [filters, setFilters] = useState<ShopFilterState>({
    collection: searchParams.get('collection') || 'all',
    pairing: searchParams.get('pairing') || 'all',
    minSpice: Number(searchParams.get('minSpice') || 1),
    minTang: Number(searchParams.get('minTang') || 1),
    minSweet: Number(searchParams.get('minSweet') || 1),
  });

  // Sync URL query params if user clicks navbar/footer collection link
  useEffect(() => {
    const colParam = searchParams.get('collection') || 'all';
    const qParam = searchParams.get('q') || '';
    const pairingParam = searchParams.get('pairing') || 'all';
    setFilters((prev) => ({ ...prev, collection: colParam, pairing: pairingParam }));
    setSearchInput(qParam);
  }, [searchParams]);

  const { data: collectionsData } = useQuery({
    queryKey: ['collections'],
    queryFn: api.getCollections,
  });

  const { data: productsData, isLoading, isError, refetch } = useQuery({
    queryKey: ['products', 'shop', filters, sort, searchInput],
    queryFn: () =>
      api.getProducts({
        q: searchInput.trim() || undefined,
        collection: filters.collection !== 'all' ? filters.collection : undefined,
        pairing: filters.pairing !== 'all' ? filters.pairing : undefined,
        minSpice: filters.minSpice > 1 ? filters.minSpice : undefined,
        minTang: filters.minTang > 1 ? filters.minTang : undefined,
        minSweet: filters.minSweet > 1 ? filters.minSweet : undefined,
        sort,
        limit: 50,
      }),
  });

  const collections = collectionsData?.collections || [];
  const products = productsData?.products || [];

  function handleReset() {
    setSearchInput('');
    setSort('popular');
    setFilters({
      collection: 'all',
      pairing: 'all',
      minSpice: 1,
      minTang: 1,
      minSweet: 1,
    });
    setSearchParams({});
  }

  function selectCollectionTab(slug: string) {
    setFilters((prev) => ({ ...prev, collection: slug }));
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('collection');
    else next.set('collection', slug);
    setSearchParams(next);
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10">
      {/* Page Header */}
      <div className="border-b border-[#E8DCC4] pb-6">
        <p className="text-xs font-semibold text-[#B23B15]">
          Artisanal Cellar · হরেক রকম ঘরোয়া আচার
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#301102]">
          The Achar Cellar
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#51443E] max-w-2xl">
          Browse our small-batch sun-cured pickles. Filter by heat level, tanginess, or your favorite Bangladeshi meal.
        </p>

        {/* Collection Tabs */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => selectCollectionTab('all')}
            className={`rounded-sm px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              filters.collection === 'all'
                ? 'bg-[#4A2511] text-white'
                : 'bg-white border border-[#E8DCC4] text-[#4A2511] hover:border-[#D99B26]'
            }`}
          >
            All Jars
          </button>
          {collections.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => selectCollectionTab(c.slug)}
              className={`rounded-sm px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                filters.collection === c.slug
                  ? 'bg-[#4A2511] text-white'
                  : 'bg-white border border-[#E8DCC4] text-[#4A2511] hover:border-[#D99B26]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#84746D]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search mango, naga, beef, khichuri..."
            aria-label="Search pickle jars"
            className="w-full rounded-sm border border-[#E8DCC4] bg-white pl-9 pr-3 py-2 text-sm text-[#1D1C16] placeholder:text-[#84746D]"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 rounded-sm border border-[#E8DCC4] bg-white px-3.5 py-2 text-xs font-semibold text-[#4A2511] cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          <label className="flex items-center gap-2 text-xs font-medium text-[#51443E]">
            <span>Sort:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-sm border border-[#E8DCC4] bg-white px-3 py-2 text-xs font-semibold text-[#301102]"
            >
              <option value="popular">Most Popular</option>
              <option value="newest">Newest Batch</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="spiciest">Spiciest First</option>
            </select>
          </label>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-md border border-[#E8DCC4] bg-white p-5">
            <FilterPanel
              collections={collections}
              filters={filters}
              onChange={setFilters}
              onReset={handleReset}
            />
          </div>
        </aside>

        <div className="lg:col-span-9">
          {isError ? (
            <EmptyState
              icon={Search}
              title="Could not load cellar jars"
              description="Please check your connection and try refreshing the catalogue."
              action={<Button onClick={() => refetch()}>Try Again</Button>}
            />
          ) : isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No jars match those filters"
              description="Try lowering the spice minimum or clearing your meal pairing filter to explore all 14 jars."
              action={<Button onClick={handleReset}>Reset Filters</Button>}
            />
          ) : (
            <>
              <p className="mb-4 text-xs text-[#51443E] tabular-nums">
                Showing <span className="font-semibold text-[#301102]">{products.length}</span>{' '}
                small-batch jar{products.length === 1 ? '' : 's'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#301102]/50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter jars"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="h-full w-full max-w-xs overflow-y-auto bg-[#FAF5EB] p-5 shadow-warm-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-3 mb-4">
              <span className="font-serif text-lg font-semibold text-[#301102]">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 text-[#51443E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterPanel
              collections={collections}
              filters={filters}
              onChange={setFilters}
              onReset={handleReset}
            />
            <div className="mt-6">
              <Button className="w-full" onClick={() => setMobileFiltersOpen(false)}>
                Show {products.length} Jars
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
