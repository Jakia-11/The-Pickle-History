import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  disabled?: boolean;
}

export function QuantityStepper({
  value,
  min = 1,
  max = 10,
  onChange,
  disabled = false,
}: QuantityStepperProps) {
  return (
    <div className="inline-flex items-center rounded-sm border border-[#E8DCC4] bg-white">
      <button
        type="button"
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Decrease quantity"
        className="flex h-10 w-10 items-center justify-center text-[#4A2511] hover:bg-[#F4EBD9] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span
        className="w-9 text-center text-sm font-semibold text-[#301102] tabular-nums"
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label="Increase quantity"
        className="flex h-10 w-10 items-center justify-center text-[#4A2511] hover:bg-[#F4EBD9] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
