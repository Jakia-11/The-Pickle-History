import { RotateCcw } from 'lucide-react';
import { MEAL_PAIRINGS } from '../../shared/constants.ts';
import type { Collection } from '../../shared/types.ts';
import { PairingChip } from './PairingChip.tsx';

export interface ShopFilterState {
  collection: string;
  pairing: string;
  minSpice: number;
  minTang: number;
  minSweet: number;
}

interface FilterPanelProps {
  collections: Collection[];
  filters: ShopFilterState;
  onChange: (next: ShopFilterState) => void;
  onReset: () => void;
}

export function FilterPanel({ collections, filters, onChange, onReset }: FilterPanelProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-lg font-semibold text-[#301102]">Refine Cellar</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A2511] hover:text-[#B23B15] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-[#51443E] mb-2.5">Collection</h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => onChange({ ...filters, collection: 'all' })}
            className={`w-full text-left rounded-sm px-3 py-2 text-sm transition-colors cursor-pointer ${
              filters.collection === 'all'
                ? 'bg-[#4A2511] text-white font-semibold'
                : 'text-[#1D1C16] hover:bg-[#F4EBD9]'
            }`}
          >
            All Achar Jars
          </button>
          {collections.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onChange({ ...filters, collection: c.slug })}
              className={`w-full text-left rounded-sm px-3 py-2 text-sm transition-colors cursor-pointer ${
                filters.collection === c.slug
                  ? 'bg-[#4A2511] text-white font-semibold'
                  : 'text-[#1D1C16] hover:bg-[#F4EBD9]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-[#E8DCC4]">
        <h3 className="text-xs font-semibold text-[#51443E] mb-2.5">Pairs Best With</h3>
        <div className="flex flex-wrap gap-2">
          <PairingChip
            label="All Meals"
            active={filters.pairing === 'all'}
            onClick={() => onChange({ ...filters, pairing: 'all' })}
          />
          {MEAL_PAIRINGS.map((meal) => (
            <PairingChip
              key={meal}
              label={meal}
              active={filters.pairing === meal}
              onClick={() =>
                onChange({ ...filters, pairing: filters.pairing === meal ? 'all' : meal })
              }
            />
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-[#E8DCC4] space-y-4">
        <h3 className="text-xs font-semibold text-[#51443E]">Minimum Taste Profile</h3>

        <label className="block">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-[#1D1C16] font-medium">Spice (ঝাল)</span>
            <span className="font-semibold text-[#B23B15] tabular-nums">
              {filters.minSpice === 1 ? 'Any' : `${filters.minSpice}+ / 5`}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            value={filters.minSpice}
            onChange={(e) => onChange({ ...filters, minSpice: Number(e.target.value) })}
            className="w-full accent-[#B23B15] cursor-pointer"
          />
        </label>

        <label className="block">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-[#1D1C16] font-medium">Tanginess (টক)</span>
            <span className="font-semibold text-[#D99B26] tabular-nums">
              {filters.minTang === 1 ? 'Any' : `${filters.minTang}+ / 5`}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            value={filters.minTang}
            onChange={(e) => onChange({ ...filters, minTang: Number(e.target.value) })}
            className="w-full accent-[#D99B26] cursor-pointer"
          />
        </label>

        <label className="block">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-[#1D1C16] font-medium">Sweetness (মিষ্টি)</span>
            <span className="font-semibold text-[#4A2511] tabular-nums">
              {filters.minSweet === 1 ? 'Any' : `${filters.minSweet}+ / 5`}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            value={filters.minSweet}
            onChange={(e) => onChange({ ...filters, minSweet: Number(e.target.value) })}
            className="w-full accent-[#4A2511] cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
}
