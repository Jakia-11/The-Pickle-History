import { Plus, X } from 'lucide-react';
import { formatBdt } from '../../shared/constants.ts';
import type { Product, ProductSize } from '../../shared/types.ts';
import { ProductImage } from './ProductImage.tsx';

interface BundleSlotProps {
  slotIndex: number;
  selectedProduct?: Product;
  selectedSize?: ProductSize;
  isActive: boolean;
  onSelectSlot: () => void;
  onClear: () => void;
}

export function BundleSlot({
  slotIndex,
  selectedProduct,
  selectedSize,
  isActive,
  onSelectSlot,
  onClear,
}: BundleSlotProps) {
  if (!selectedProduct || !selectedSize) {
    return (
      <button
        type="button"
        onClick={onSelectSlot}
        className={`flex flex-col items-center justify-center rounded-md border-2 border-dashed p-5 text-center transition-all min-h-[172px] cursor-pointer ${
          isActive
            ? 'border-[#D99B26] bg-[#F4EBD9]'
            : 'border-[#E8DCC4] bg-white/60 hover:border-[#D99B26]/70'
        }`}
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4A2511]/10 text-[#4A2511]">
          <Plus className="h-5 w-5" />
        </span>
        <span className="mt-2.5 text-sm font-semibold text-[#301102]">
          Jar Slot {slotIndex + 1}
        </span>
        <span className="mt-1 text-xs text-[#51443E]">
          {isActive ? 'Pick a jar below' : 'Click to choose a jar'}
        </span>
      </button>
    );
  }

  return (
    <div
      className={`relative flex flex-col rounded-md border bg-white p-3 transition-all ${
        isActive ? 'border-[#D99B26] ring-1 ring-[#D99B26]' : 'border-[#E8DCC4]'
      }`}
    >
      <button
        type="button"
        onClick={onClear}
        aria-label={`Remove ${selectedProduct.name} from slot ${slotIndex + 1}`}
        className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF5EB] text-[#4A2511] hover:bg-[#E8DCC4] cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={onSelectSlot}
        className="flex items-center gap-3 text-left cursor-pointer pr-7"
      >
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-[#F4EBD9]">
          <ProductImage
            src={selectedProduct.image_urls[0]}
            alt={selectedProduct.name}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#84746D]">Jar {slotIndex + 1}</p>
          <p className="font-serif text-sm font-semibold text-[#301102] line-clamp-2">
            {selectedProduct.name}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-[#4A2511] tabular-nums">
            {selectedSize.label} · {formatBdt(selectedSize.price_bdt)}
          </p>
        </div>
      </button>
    </div>
  );
}
