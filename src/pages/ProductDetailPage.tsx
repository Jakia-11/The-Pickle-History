import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Heart,
  MapPin,
  MessageCircle,
  ShoppingBag,
  Sun,
} from 'lucide-react';
import { formatBdt } from '../../shared/constants.ts';
import { api } from '../lib/api.ts';
import { buildWhatsAppOrderUrl } from '../lib/whatsapp.ts';
import { useStore } from '../contexts/StoreContext.tsx';
import { Button } from '../components/Button.tsx';
import { EmptyState } from '../components/EmptyState.tsx';
import { PairingChip } from '../components/PairingChip.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductImage } from '../components/ProductImage.tsx';
import { QuantityStepper } from '../components/QuantityStepper.tsx';
import { SizeSelector } from '../components/SizeSelector.tsx';
import { PageSkeleton } from '../components/Skeleton.tsx';
import { TasteMeter } from '../components/TasteMeter.tsx';

export function ProductDetailPage() {
  const { slug = '' } = useParams();
  const { addToCart, toggleWishlist, wishlistIds, showToast } = useStore();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api.getProductBySlug(slug),
    enabled: Boolean(slug),
  });

  const product = data?.product;
  const related = data?.related || [];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSizeId, setSelectedSizeId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (product?.sizes?.length) {
      const firstInStock = product.sizes.find((s) => s.stock_qty > 0) || product.sizes[0];
      setSelectedSizeId(firstInStock.id);
      setActiveImageIdx(0);
      setQuantity(1);
    }
  }, [product?.id]);

  if (isLoading) return <PageSkeleton />;

  if (isError || !product) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Pickle jar not found"
          description="This batch may have moved or sold out. Explore our full cellar of 14 artisanal jars."
          action={
            <Link to="/shop">
              <Button>Back to Cellar</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const activeSize =
    product.sizes.find((s) => s.id === selectedSizeId) || product.sizes[0];
  const isOutOfStock = !activeSize || activeSize.stock_qty <= 0;
  const isWishlisted = wishlistIds.has(product.id);

  async function handleAdd() {
    if (!activeSize || isOutOfStock) return;
    setAdding(true);
    try {
      await addToCart(activeSize.id, quantity);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to add jar to cart', 'error');
    } finally {
      setAdding(false);
    }
  }

  const whatsappUrl = buildWhatsAppOrderUrl({
    productName: product.name,
    sizeLabel: activeSize?.label,
    quantity,
    priceBdt: activeSize?.price_bdt,
  });

  return (
    <div className="pb-20 lg:pb-12">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A2511] hover:text-[#B23B15] mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Cellar
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Gallery */}
          <div className="lg:col-span-6 space-y-3 lg:sticky lg:top-24 lg:self-start">
            <div className="aspect-square overflow-hidden rounded-md border border-[#E8DCC4] bg-[#F4EBD9]">
              <ProductImage
                src={product.image_urls[activeImageIdx] || product.image_urls[0]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>

            {product.image_urls.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.image_urls.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-square overflow-hidden rounded-sm border cursor-pointer ${
                      activeImageIdx === idx
                        ? 'border-[#D99B26] ring-1 ring-[#D99B26]'
                        : 'border-[#E8DCC4] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ProductImage
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#84746D]">
                <span>{product.batch_number}</span>
                <span aria-hidden="true">·</span>
                <span>{product.regional_origin}</span>
                {product.collection && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{product.collection.name}</span>
                  </>
                )}
              </div>

              <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#301102]">
                {product.name}
              </h1>
              {product.subtitle_bn && (
                <p className="mt-1 text-sm font-medium text-[#51443E]">{product.subtitle_bn}</p>
              )}

              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-3xl font-bold text-[#301102] tabular-nums">
                  {activeSize ? formatBdt(activeSize.price_bdt) : '—'}
                </span>
                <span className="text-sm text-[#51443E]">
                  {activeSize ? `${activeSize.label} · Glass Boyam` : ''}
                </span>
              </div>
            </div>

            <p className="text-base text-[#1D1C16] leading-relaxed">{product.description}</p>

            {/* Taste Profile */}
            <div className="rounded-md border border-[#E8DCC4] bg-white p-4 space-y-3">
              <h2 className="text-xs font-semibold text-[#301102] uppercase tracking-wider">
                Sensory Flavour Profile
              </h2>
              <TasteMeter
                spice={product.spice_score}
                tangy={product.tangy_score}
                sweet={product.sweet_score}
              />
              <div className="pt-2 border-t border-[#E8DCC4]/70 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#4A2511]">Pairs best with:</span>
                {product.meal_pairings.map((meal) => (
                  <PairingChip key={meal} label={meal} />
                ))}
              </div>
            </div>

            {/* Size & Quantity */}
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#51443E] mb-2">Choose Jar Weight</p>
                <SizeSelector
                  sizes={product.sizes}
                  selectedSizeId={selectedSizeId}
                  onSelect={setSelectedSizeId}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <QuantityStepper
                  value={quantity}
                  max={Math.min(10, activeSize?.stock_qty || 1)}
                  onChange={setQuantity}
                  disabled={isOutOfStock}
                />

                <Button
                  size="lg"
                  className="flex-1 min-w-[180px]"
                  disabled={isOutOfStock}
                  isLoading={adding}
                  onClick={handleAdd}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {isOutOfStock ? 'Currently Sold Out' : 'Add to Jar'}
                </Button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  className="flex h-12 w-12 items-center justify-center rounded-sm border border-[#E8DCC4] bg-white text-[#4A2511] hover:border-[#D99B26] cursor-pointer"
                >
                  <Heart
                    className={`h-5 w-5 ${isWishlisted ? 'fill-[#B23B15] text-[#B23B15]' : ''}`}
                  />
                </button>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#1E5E3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#174B2E] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Order via WhatsApp ({activeSize?.label}, Qty {quantity})
              </a>
            </div>

            {/* Batch & Origin Card */}
            <div className="rounded-md border border-[#E8DCC4] bg-[#F4EBD9] p-4 space-y-2.5">
              <h2 className="font-serif text-base font-semibold text-[#301102]">
                Batch &amp; Provenance Card
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#51443E]">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#4A2511]" />
                  <span>
                    <strong className="text-[#301102]">Harvest Batch:</strong> {product.batch_number}{' '}
                    ({product.batch_date})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#4A2511]" />
                  <span>
                    <strong className="text-[#301102]">Origin:</strong> {product.regional_origin}
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#51443E] leading-relaxed pt-1">{product.story}</p>
              <div className="pt-2 border-t border-[#E8DCC4]">
                <p className="text-xs font-semibold text-[#301102]">Ingredients:</p>
                <p className="mt-1 text-xs text-[#51443E]">{product.ingredients.join(' · ')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 21-Day Solar Curing Journey */}
        <section className="mt-16 rounded-md border border-[#E8DCC4] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#D99B26] uppercase">
            <Sun className="h-4 w-4" />
            21-Day Solar Curing Journey
          </div>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#301102]">
            Why Patience Replaces Artificial Vinegar
          </h2>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <p className="text-sm font-bold text-[#4A2511]">Days 1–5 · Salt &amp; Sun Prep</p>
              <p className="text-sm text-[#51443E] leading-relaxed">
                Orchard fruits are washed, hand-sliced, dusted with turmeric and sea salt, and sun-dried on woven bamboo kula trays to draw out excess moisture naturally.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-sm font-bold text-[#4A2511]">Days 6–14 · Ghani Mustard Infusion</p>
              <p className="text-sm text-[#51443E] leading-relaxed">
                Whole dry-roasted panch phoron and spices are folded in, then topped with warm cold-pressed Pabna mustard oil inside sun-sterilised glass boyams.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-sm font-bold text-[#4A2511]">Days 15–21 · Rooftop Mellowing</p>
              <p className="text-sm text-[#51443E] leading-relaxed">
                Jars rest under gentle afternoon sunlight covered with muslin cloth until flavors deepen into rich, shelf-stable artisanal achar.
              </p>
            </div>
          </div>
        </section>

        {/* Reviews */}
        <section className="mt-12">
          <h2 className="font-serif text-2xl font-semibold text-[#301102]">
            Verified Tasting Notes
          </h2>
          {product.reviews && product.reviews.length > 0 ? (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-5">
              {product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-md border border-[#E8DCC4] bg-white p-5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-[#556B2F] font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified Order
                    </span>
                    <span className="text-[#D99B26]">{'★'.repeat(rev.rating)}</span>
                  </div>
                  <p className="text-sm text-[#1D1C16] leading-relaxed">“{rev.comment}”</p>
                  <p className="text-xs font-semibold text-[#301102]">
                    {rev.reviewer_name} · <span className="font-normal text-[#51443E]">{rev.reviewer_city}</span>
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#51443E]">
              Freshly bottled in {product.batch_number}. Be the first to taste this harvest batch!
            </p>
          )}
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-14 pt-10 border-t border-[#E8DCC4]">
            <h2 className="font-serif text-2xl font-semibold text-[#301102] mb-6">
              Pair With Other Jars
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Compact Sticky Mobile Add-to-Cart Bar (< 15% mobile height) */}
      <div className="fixed bottom-0 inset-x-0 z-30 border-t border-[#E8DCC4] bg-[#FAF5EB]/95 backdrop-blur-sm px-4 py-2.5 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#301102] tabular-nums">
              {activeSize ? formatBdt(activeSize.price_bdt * quantity) : '—'}
            </p>
            <p className="text-[11px] text-[#51443E]">{activeSize?.label}</p>
          </div>
          <Button
            size="md"
            disabled={isOutOfStock}
            isLoading={adding}
            onClick={handleAdd}
          >
            <ShoppingBag className="h-4 w-4" />
            {isOutOfStock ? 'Sold Out' : 'Add to Jar'}
          </Button>
        </div>
      </div>
    </div>
  );
}
