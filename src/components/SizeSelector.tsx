import { formatBdt } from '../../shared/constants.ts';
import type { ProductSize } from '../../shared/types.ts';

interface SizeSelectorProps {
  sizes: ProductSize[];
  selectedSizeId: string;
  onSelect: (sizeId: string) => void;
}

export function SizeSelector({ sizes, selectedSizeId, onSelect }: SizeSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Select jar weight">
      {sizes.map((size) => {
        const isSelected = size.id === selectedSizeId;
        const outOfStock = size.stock_qty <= 0;
        return (
          <button
            key={size.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={outOfStock}
            onClick={() => onSelect(size.id)}
            className={`flex flex-col items-start justify-between rounded-sm border p-3 text-left transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              isSelected
                ? 'border-[#D99B26] bg-[#F4EBD9] ring-1 ring-[#D99B26]'
                : 'border-[#E8DCC4] bg-white hover:border-[#4A2511]/40'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#301102]">{size.label}</span>
              <span className="text-sm font-bold text-[#4A2511] tabular-nums">
                {formatBdt(size.price_bdt)}
              </span>
            </div>
            <span className="mt-1 text-[11px] text-[#51443E]">
              {outOfStock
                ? 'Out of stock'
                : size.stock_qty <= 5
                ? `Only ${size.stock_qty} jars left`
                : 'In stock · Glass boyam'}
            </span>
          </button>
        );
      })}
    </div>
  );
}
