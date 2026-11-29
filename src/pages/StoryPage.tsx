import { Link } from 'react-router-dom';
import { ArrowRight, Droplets, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import { IMG_CRAFT, IMG_HERO } from '../../shared/demoData.ts';
import { Button } from '../components/Button.tsx';
import { ProductImage } from '../components/ProductImage.tsx';

export function StoryPage() {
  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-[#E8DCC4] bg-[#F4EBD9]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-semibold text-[#B23B15] uppercase">
                Our Craft &amp; Heritage · ছাদের রোদ ও ঘানির তেল
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#301102] leading-tight">
                Slow-Cured Like Dadi Used To—Tested for Modern Hygiene
              </h1>
              <p className="text-base text-[#51443E] leading-relaxed">
                The Pickle Story began on a quiet Dhanmondi rooftop where woven bamboo kula trays dried Rajshahi mangoes beside terracotta bowls of roasted panch phoron. Every jar we bottle honors that unhurried rhythm without shortcuts.
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-md border border-[#E8DCC4] shadow-warm">
                <ProductImage
                  src={IMG_CRAFT}
                  alt="Drying sliced green mangoes coated in turmeric and chili on woven bamboo trays under Dhaka sun"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Pillars */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-md border border-[#E8DCC4] bg-white p-6 space-y-3">
            <Sun className="h-6 w-6 text-[#D99B26]" />
            <h2 className="font-serif text-xl font-semibold text-[#301102]">
              01. 21-Day Natural Solar Curing
            </h2>
            <p className="text-sm text-[#51443E] leading-relaxed">
              Commercial pickles boil fruit in synthetic acetic acid to finish in two hours. We cure our fruit in coarse sea salt and turmeric under muslin cloth for up to 21 sunny days so moisture evaporates naturally.
            </p>
          </div>

          <div className="rounded-md border border-[#E8DCC4] bg-white p-6 space-y-3">
            <Droplets className="h-6 w-6 text-[#4A2511]" />
            <h2 className="font-serif text-xl font-semibold text-[#301102]">
              02. Cold-Pressed Pabna Mustard Oil
            </h2>
            <p className="text-sm text-[#51443E] leading-relaxed">
              We source single-press shorisha tel directly from wooden ghani mills in Pabna. Pure mustard oil acts as a golden natural seal that locks out air while carrying aromatic spice oils deep into each bite.
            </p>
          </div>

          <div className="rounded-md border border-[#E8DCC4] bg-white p-6 space-y-3">
            <ShieldCheck className="h-6 w-6 text-[#556B2F]" />
            <h2 className="font-serif text-xl font-semibold text-[#301102]">
              03. Steam-Sterilised Glass Boyams
            </h2>
            <p className="text-sm text-[#51443E] leading-relaxed">
              Zero plastic leaching. Every glass jar and metal lid is steam-sterilised at 110°C, oven-dried, filled using stainless-steel ladles, and sealed with tamper-evident cotton bonnets.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-md border border-[#E8DCC4] bg-white p-6 sm:p-10">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-md border border-[#E8DCC4]">
              <ProductImage
                src={IMG_HERO}
                alt="Completed glass jars topped with handloom cloth bonnets"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#556B2F]">
              <Sparkles className="h-4 w-4" />
              Single-Origin Bangladeshi Sourcing
            </div>
            <h2 className="font-serif text-3xl font-semibold text-[#301102]">
              From Rajshahi Orchards to Sylhet Hillsides
            </h2>
            <p className="text-sm sm:text-base text-[#51443E] leading-relaxed">
              Great achar starts with harvest timing. We buy crisp Fazli mangoes from Chapai Nawabganj before they soften, pungent Naga chilies directly from Moulvibazar farms, wild Bogura jujube berries in autumn, and emerald Jolpai from Tangail every November.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/shop">
                <Button>
                  Explore All 14 Jars
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/bundle">
                <Button variant="secondary">Build a 3-Jar Box</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
