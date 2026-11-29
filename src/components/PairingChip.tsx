interface PairingChipProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

export function PairingChip({ label, active = false, onClick }: PairingChipProps) {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          active
            ? 'bg-[#4A2511] text-white border-[#4A2511]'
            : 'bg-[#F4EBD9] text-[#4A2511] border-[#E8DCC4] hover:border-[#D99B26]'
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-[#D99B26]' : 'bg-[#B23B15]'}`}
          aria-hidden="true"
        />
        {label}
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm bg-[#F4EBD9] border border-[#E8DCC4] px-2 py-0.5 text-[11px] font-medium text-[#4A2511] whitespace-nowrap">
      {label}
    </span>
  );
}
