import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  Droplets,
  Flame,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  BUNDLE_DISCOUNT_PERCENT,
  HOME_MEAL_PAIRING_FILTERS,
  formatBdt,
} from '../../shared/constants.ts';
import { IMG_CRAFT, IMG_HERO } from '../../shared/demoData.ts';
import { api } from '../lib/api.ts';
import { buildWhatsAppOrderUrl } from '../lib/whatsapp.ts';
import { Button } from '../components/Button.tsx';
import { PairingChip } from '../components/PairingChip.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductImage } from '../components/ProductImage.tsx';
import { ProductCardSkeleton } from '../components/Skeleton.tsx';
import { TrustBadge } from '../components/TrustBadge.tsx';

const TESTIMONIALS = [
  {
    name: 'Tahmina Chowdhury',
    role: 'Home Chef & Mother · Gulshan 2, Dhaka',
    quote:
      'Before finding The Pickle Story, store-bought jars always tasted sharply of synthetic vinegar. Their Rooftop Mango tastes genuinely sun-cured—we finished our first 500g boyam over weekend khichuri in four days.',
  },
  {
    name: 'Rafiqul Hasan',
    role: 'Food Enthusiast · Agrabad, Chattogram',
    quote:
      'Ordered the 3-Jar Bundle for my parents and added the Sylheti Naga & Garlic for myself. Glass jars arrived double-wrapped in jute without a single drop leaked, and the Naga aroma is unmistakable.',
  },
  {
    name: 'Mehejabin Karim',
    role: 'Architect · Dhanmondi, Dhaka',
    quote:
      'The Old Dhaka Beef Achar saves busy weeknight dinners. Two spoons with warm paratha feels straight out of an heirloom dastarkhwan.',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const [selectedPairing, setSelectedPairing] = useState<string>('all');

  const { data: collectionsData } = useQuery({
    queryKey: ['collections'],
    queryFn: api.getCollections,
  });

  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ['products', 'home'],
    queryFn: () => api.getProducts({ limit: 50, sort: 'popular' }),
  });

  const collections = collectionsData?.collections || [];
  const allProducts = productsData?.products || [];

  const displayedProducts = useMemo(() => {
    if (selectedPairing === 'all') {
      return allProducts.filter((p) => p.is_featured).slice(0, 6);
    }
    return allProducts
      .filter((p) =>
        p.meal_pairings.some((m) => m.toLowerCase() === selectedPairing.toLowerCase())
      )
      .slice(0, 6);
  }, [allProducts, selectedPairing]);

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-[#E8DCC4] bg-[#FAF5EB]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wider text-[#B23B15] uppercase">
                Small-Batch Dhaka Rooftop Craft · রোদে শুকানো খাঁটি আচার
              </p>
              <h1 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.12] tracking-tight text-[#301102]">
                Sun-Cured Bengal Heritage in Every Glass Jar
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#51443E] leading-relaxed max-w-xl">
                Hand-cut seasonal mangoes, Sylheti Naga chilies, and heirloom spices steeped for 21 days in cold-pressed Pabna mustard oil. Zero artificial preservatives, bottled fresh for Bangladeshi tables.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button size="lg" variant="primary" onClick={() => navigate('/shop')}>
                  Explore the Batch
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <a
                  href={buildWhatsAppOrderUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#1E5E3A] px-6 py-3 text-base font-semibold text-white hover:bg-[#174B2E] transition-colors min-h-[48px] whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Quick Order
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] lg:min-h-[440px] overflow-hidden rounded-md border border-[#E8DCC4] bg-[#F4EBD9] shadow-warm">
                <ProductImage
                  src={IMG_HERO}
                  alt="Vintage glass jars of sun-cured Bangladeshi mango and chili pickle on a sunlit terracotta platter"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-width Hero Metrics Strip */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-[#E8DCC4] pt-8">
            <div className="rounded-md bg-white border border-[#E8DCC4] p-4">
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#301102] tabular-nums">
                21 Days
              </p>
              <p className="mt-1 text-xs text-[#51443E]">Natural rooftop sun-curing</p>
            </div>
            <div className="rounded-md bg-white border border-[#E8DCC4] p-4">
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#301102] tabular-nums">
                100%
              </p>
              <p className="mt-1 text-xs text-[#51443E]">Cold-pressed Pabna mustard oil</p>
            </div>
            <div className="rounded-md bg-white border border-[#E8DCC4] p-4">
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#301102] tabular-nums">
                0 g
              </p>
              <p className="mt-1 text-xs text-[#51443E]">Artificial preservatives or acetic acid</p>
            </div>
            <div className="rounded-md bg-white border border-[#E8DCC4] p-4">
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#301102] tabular-nums">
                14 Jars
              </p>
              <p className="mt-1 text-xs text-[#51443E]">Hand-numbered seasonal batches</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Heritage Trust Strip */}
      <section className="bg-[#F4EBD9]/70 border-b border-[#E8DCC4]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <TrustBadge
              icon={Droplets}
              title="Ghani Pressed Mustard Oil"
              subtitle="First-press pure Pabna shorisha oil with rich natural pungency"
            />
            <TrustBadge
              icon={Sun}
              title="21-Day Sun-Steeped"
              subtitle="Cured slowly on woven kula mats under Bengal sunlight"
            />
            <TrustBadge
              icon={ShieldCheck}
              title="Zero Chemical Preservatives"
              subtitle="Preserved naturally using sea salt, sun, turmeric & pure oil"
            />
            <TrustBadge
              icon={Award}
              title="Single-Origin Spices"
              subtitle="Rajshahi Fazli mango, Sylheti Naga & Tangail green jolpai"
            />
          </div>
        </div>
      </section>

      {/* 3. Featured Collections */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#301102]">
              Explore Our Cellar Collections
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#51443E]">
              From mild sweet-sour family classics to fiery Sylheti Naga reserves.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A2511] hover:text-[#B23B15] whitespace-nowrap"
          >
            View All 14 Jars
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {collections.slice(0, 4).map((col) => (
            <Link
              key={col.id}
              to={`/shop?collection=${col.slug}`}
              className="group overflow-hidden rounded-md border border-[#E8DCC4] bg-white transition-all hover:border-[#D99B26] hover:shadow-warm"
            >
              <div className="aspect-[4/3] bg-[#F4EBD9] overflow-hidden">
                <ProductImage
                  src={col.image_url}
                  alt={col.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4">
                <h3 className="font-serif text-lg font-semibold text-[#301102] group-hover:text-[#4A2511]">
                  {col.name}
                </h3>
                <p className="mt-1 text-xs text-[#51443E] line-clamp-2 leading-relaxed">
                  {col.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Interactive Shop by Meal Pairing + Bestsellers */}
      <section className="border-t border-b border-[#E8DCC4] bg-white/60">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#301102]">
                Shop by Meal Pairing
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#51443E]">
                Select what is on your plate today to discover the ideal achar companion.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <PairingChip
                label="Featured Bestsellers"
                active={selectedPairing === 'all'}
                onClick={() => setSelectedPairing('all')}
              />
              {HOME_MEAL_PAIRING_FILTERS.map((meal) => (
                <PairingChip
                  key={meal}
                  label={meal}
                  active={selectedPairing === meal}
                  onClick={() => setSelectedPairing(meal)}
                />
              ))}
            </div>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <Button size="lg" variant="secondary" onClick={() => navigate('/shop')}>
              View All {allProducts.length || 14} Jars in Cellar
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* 5. Dark Build-Your-3-Jar Box Feature */}
      <section className="bg-[#301102] text-[#FAF5EB]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold tracking-wider text-[#D99B26] uppercase">
                Custom Pantry Box · Save {BUNDLE_DISCOUNT_PERCENT}% Automatically
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                Build Your Own 3-Jar Heritage Box
              </h2>
              <p className="text-base text-[#E8DCC4]/90 leading-relaxed">
                Mix and match any three glass jars—pair mild Rooftop Mango with fiery Sylheti Naga and tender Old Dhaka Beef Achar. Packed in cushioned jute wrapping with an optional handwritten gift note.
              </p>

              <div className="grid grid-cols-3 gap-3 pt-2">
                {['01. Mild & Sweet', '02. Fiery Naga', '03. Tangy Jolpai'].map((slot) => (
                  <div
                    key={slot}
                    className="rounded-md border border-[#E8DCC4]/25 bg-white/5 p-3 text-center"
                  >
                    <PackageCheck className="mx-auto h-5 w-5 text-[#D99B26]" />
                    <p className="mt-1.5 text-xs font-semibold text-white">{slot}</p>
                  </div>
                ))}
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-4">
                <Button variant="accent" size="lg" onClick={() => navigate('/bundle')}>
                  Build Your 3-Jar Box
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <span className="text-sm text-[#E8DCC4]/80">
                  Example 3-jar pack from {formatBdt(926)} (after 15% savings)
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-md border border-[#E8DCC4]/20">
                <ProductImage
                  src={IMG_CRAFT}
                  alt="Traditional Bangladeshi rooftop sun-curing of sliced raw mangoes on woven bamboo trays"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Testimonials */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#301102]">
            From Our Rooftops to Bangladeshi Homes
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#51443E]">
            Trusted by families across Dhaka, Chattogram, and Sylhet.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <blockquote
              key={t.name}
              className="flex flex-col justify-between rounded-md border border-[#E8DCC4] bg-white p-6"
            >
              <p className="text-sm text-[#1D1C16] leading-relaxed">“{t.quote}”</p>
              <footer className="mt-5 pt-4 border-t border-[#E8DCC4]">
                <p className="font-serif text-base font-semibold text-[#301102]">{t.name}</p>
                <p className="text-xs text-[#51443E]">{t.role}</p>
              </footer>
            </blockquote>
          ))}
        </div>

        {/* Helpful craft link banner */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-md border border-[#E8DCC4] bg-[#F4EBD9] p-6">
          <div className="flex items-center gap-3">
            <Flame className="h-6 w-6 text-[#B23B15] shrink-0" />
            <div>
              <p className="font-serif text-lg font-semibold text-[#301102]">
                Curious how we sterilise glass boyams & cure without chemicals?
              </p>
              <p className="text-sm text-[#51443E]">
                Read our 21-day rooftop curing & hygiene standards.
              </p>
            </div>
          </div>
          <Button variant="secondary" onClick={() => navigate('/story')}>
            <Sparkles className="h-4 w-4" />
            Read Our Story
          </Button>
        </div>
      </section>
    </div>
  );
}
