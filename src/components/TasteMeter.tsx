interface TasteMeterProps {
  spice: number;
  tangy: number;
  sweet: number;
  compact?: boolean;
}

function MeterRow({
  label,
  labelBn,
  score,
  fillColor,
}: {
  label: string;
  labelBn: string;
  score: number;
  fillColor: string;
}) {
  const clamped = Math.max(1, Math.min(5, Math.round(score)));
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="text-[#51443E] font-medium whitespace-nowrap">
        {label} <span className="text-[#84746D]">({labelBn})</span>
      </span>
      <div
        className="flex items-center gap-1"
        aria-label={`${label}: ${clamped} out of 5`}
        title={`${label}: ${clamped}/5`}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className="inline-block h-2 w-2 rounded-full transition-colors"
            style={{
              backgroundColor: n <= clamped ? fillColor : '#E8DCC4',
            }}
          />
        ))}
        <span className="ml-1 text-[11px] font-semibold text-[#51443E] tabular-nums">
          {clamped}/5
        </span>
      </div>
    </div>
  );
}

export function TasteMeter({ spice, tangy, sweet, compact = false }: TasteMeterProps) {
  return (
    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
      <MeterRow label="Spice" labelBn="ঝাল" score={spice} fillColor="#B23B15" />
      <MeterRow label="Tanginess" labelBn="টক" score={tangy} fillColor="#D99B26" />
      <MeterRow label="Sweetness" labelBn="মিষ্টি" score={sweet} fillColor="#7B3F00" />
    </div>
  );
}
