import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, PackagePlus, Sparkles } from 'lucide-react';
import { BUNDLE_DISCOUNT_PERCENT, BUNDLE_SIZE, formatBdt } from '../../shared/constants.ts';
import type { Product, ProductSize } from '../../shared/types.ts';
import { api } from '../lib/api.ts';
import { useStore } from '../contexts/StoreContext.tsx';
import { BundleSlot } from '../components/BundleSlot.tsx';
import { Button } from '../components/Button.tsx';
import { ProductImage } from '../components/ProductImage.tsx';
import { PageSkeleton } from '../components/Skeleton.tsx';

interface SlotSelection {
  product: Product;
  size: ProductSize;
}

export function BundleBuilderPage() {
  const { addBundleToCart, showToast } = useStore();
  const [slots, setSlots] = useState<(SlotSelection | null)[]>([null, null, null]);
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [collectionFilter, setCollectionFilter] = useState<string>('all');
  const [giftNote, setGiftNote] = useState('');
  const [adding, setAdding] = useState(false);

  const { data: collectionsData } = useQuery({
    queryKey: ['collections'],
    queryFn: api.getCollections,
  });

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['products', 'bundle-builder'],
    queryFn: () => api.getProducts({ limit: 50, sort: 'popular' }),
  });

  const collections = collectionsData?.collections || [];
  const allProducts = (productsData?.products || []).filter(
    (p) => p.sizes.some((s) => s.stock_qty > 0) && p.collection?.slug !== 'gift-boxes'
  );

  const filteredProducts = useMemo(() => {
    if (collectionFilter === 'all') return allProducts;
    return allProducts.filter((p) => p.collection?.slug === collectionFilter);
  }, [allProducts, collectionFilter]);

  const filledSizeIds = slots.filter((s): s is SlotSelection => Boolean(s)).map((s) => s.size.id);
  const isBundleComplete = filledSizeIds.length === BUNDLE_SIZE;

  // Query live /api/bundles/quote whenever 3 jars are selected
  const { data: quoteData } = useQuery({
    queryKey: ['bundle-quote', filledSizeIds],
    queryFn: () => api.getBundleQuote(filledSizeIds),
    enabled: isBundleComplete,
  });

  const localSubtotal = slots.reduce((sum, s) => sum + (s ? s.size.price_bdt : 0), 0);
  const localDiscount = isBundleComplete
    ? Math.round((localSubtotal * BUNDLE_DISCOUNT_PERCENT) / 100)
    : 0;

  const subtotal = quoteData?.quote.subtotal_bdt ?? localSubtotal;
  const discount = quoteData?.quote.bundle_discount_bdt ?? localDiscount;
  const finalTotal = quoteData?.quote.total_bdt ?? Math.max(0, subtotal - discount);

  function assignJarToSlot(product: Product, size: ProductSize) {
    setSlots((prev) => {
      const next = [...prev];
      next[activeSlot] = { product, size };
      // Automatically move focus to the next empty slot
      const nextEmpty = next.findIndex((item, idx) => item === null && idx !== activeSlot);
      if (nextEmpty !== -1) {
        setActiveSlot(nextEmpty);
      }
      return next;
    });
  }

  function clearSlot(idx: number) {
    setSlots((prev) => {
      const next = [...prev];
      next[idx] = null;
      return next;
    });
    setActiveSlot(idx);
  }

  async function handleAddBundle() {
    if (!isBundleComplete) return;
    setAdding(true);
    try {
      await addBundleToCart(filledSizeIds, giftNote.trim() || null);
      setSlots([null, null, null]);
      setActiveSlot(0);
      setGiftNote('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to add bundle', 'error');
    } finally {
      setAdding(false);
    }
  }

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-[#E8DCC4] pb-6">
        <p className="text-xs font-semibold text-[#B23B15]">
          Custom Gift &amp; Family Pack · Save {BUNDLE_DISCOUNT_PERCENT}%
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#301102]">
          Build Your 3-Jar Rooftop Box
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#51443E] max-w-2xl">
          Pick any three artisanal jars from our cellar. Your {BUNDLE_DISCOUNT_PERCENT}% bundle discount is applied automatically and packed with raw jute twine.
        </p>
      </div>

      {/* Top Sticky/Prominent 3-Slot Summary */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[0, 1, 2].map((idx) => (
              <BundleSlot
                key={idx}
                slotIndex={idx}
                selectedProduct={slots[idx]?.product}
                selectedSize={slots[idx]?.size}
                isActive={activeSlot === idx}
                onSelectSlot={() => setActiveSlot(idx)}
                onClear={() => clearSlot(idx)}
              />
            ))}
          </div>

          {/* Collection Filter */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs font-semibold text-[#51443E] mr-1">
              Filling Slot {activeSlot + 1}:
            </span>
            <button
              type="button"
              onClick={() => setCollectionFilter('all')}
              className={`rounded-sm px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                collectionFilter === 'all'
                  ? 'bg-[#4A2511] text-white'
                  : 'bg-white border border-[#E8DCC4] text-[#4A2511]'
              }`}
            >
              All Jars
            </button>
            {collections
              .filter((c) => c.slug !== 'gift-boxes')
              .map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCollectionFilter(c.slug)}
                  className={`rounded-sm px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    collectionFilter === c.slug
                      ? 'bg-[#4A2511] text-white'
                      : 'bg-white border border-[#E8DCC4] text-[#4A2511]'
                  }`}
                >
                  {c.name}
                </button>
              ))}
          </div>

          {/* Jar Selector Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="flex gap-3.5 rounded-md border border-[#E8DCC4] bg-white p-3.5"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-sm bg-[#F4EBD9]">
                  <ProductImage
                    src={product.image_urls[0]}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    <p className="text-[11px] font-medium text-[#84746D]">
                      {product.regional_origin} · Spice {product.spice_score}/5
                    </p>
                    <h3 className="font-serif text-base font-semibold text-[#301102] line-clamp-1">
                      {product.name}
                    </h3>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {product.sizes
                      .filter((s) => s.stock_qty > 0)
                      .map((size) => {
                        const isCurrentlyInActiveSlot =
                          slots[activeSlot]?.size.id === size.id;
                        return (
                          <button
                            key={size.id}
                            type="button"
                            onClick={() => assignJarToSlot(product, size)}
                            className={`inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                              isCurrentlyInActiveSlot
                                ? 'bg-[#D99B26] border-[#D99B26] text-[#301102]'
                                : 'bg-[#FAF5EB] border-[#E8DCC4] text-[#4A2511] hover:border-[#4A2511]'
                            }`}
                          >
                            {isCurrentlyInActiveSlot && <Check className="h-3 w-3" />}
                            {size.label} · {formatBdt(size.price_bdt)}
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Live Quote & Gift Note */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-md border border-[#E8DCC4] bg-white p-6 space-y-5 shadow-warm">
            <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-3">
              <h2 className="font-serif text-xl font-semibold text-[#301102]">
                Your 3-Jar Summary
              </h2>
              <span className="text-xs font-bold text-[#556B2F] tabular-nums">
                {filledSizeIds.length}/{BUNDLE_SIZE} Jars
              </span>
            </div>

            <div className="space-y-2.5 text-sm">
              {[0, 1, 2].map((idx) => {
                const slot = slots[idx];
                return (
                  <div key={idx} className="flex justify-between gap-2 text-[#51443E]">
                    <span className="truncate">
                      {idx + 1}. {slot ? `${slot.product.name} (${slot.size.label})` : 'Empty slot'}
                    </span>
                    <span className="font-semibold text-[#301102] tabular-nums shrink-0">
                      {slot ? formatBdt(slot.size.price_bdt) : '—'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#51443E] mb-1.5">
                Optional Gift Card Message
              </label>
              <textarea
                rows={2}
                maxLength={240}
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="Write a warm note for Eid, family, or friends..."
                className="w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3 py-2 text-sm text-[#1D1C16] placeholder:text-[#84746D]"
              />
            </div>

            <div className="space-y-2 border-t border-[#E8DCC4] pt-4 text-sm">
              <div className="flex justify-between text-[#51443E]">
                <span>Jars Subtotal</span>
                <span className="tabular-nums">{formatBdt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#556B2F] font-semibold">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  Bundle Discount ({BUNDLE_DISCOUNT_PERCENT}%)
                </span>
                <span className="tabular-nums">-{formatBdt(discount)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[#301102] pt-2 border-t border-[#E8DCC4]">
                <span>Bundle Total</span>
                <span className="tabular-nums">{formatBdt(finalTotal)}</span>
              </div>
            </div>

            <Button
              size="lg"
              className="w-full"
              disabled={!isBundleComplete}
              isLoading={adding}
              onClick={handleAddBundle}
            >
              <PackagePlus className="h-4 w-4" />
              {isBundleComplete
                ? `Add Bundle to Cart (${formatBdt(finalTotal)})`
                : `Pick ${BUNDLE_SIZE - filledSizeIds.length} More Jar${
                    BUNDLE_SIZE - filledSizeIds.length === 1 ? '' : 's'
                  }`}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
