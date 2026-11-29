import type { LucideIcon } from 'lucide-react';

interface TrustBadgeProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
}

export function TrustBadge({ icon: Icon, title, subtitle }: TrustBadgeProps) {
  return (
    <div className="flex items-start gap-3 rounded-md bg-white/80 border border-[#E8DCC4] p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#556B2F]/10 text-[#556B2F]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-semibold text-[#301102]">{title}</p>
        {subtitle && <p className="mt-0.5 text-xs text-[#51443E] leading-relaxed">{subtitle}</p>}
      </div>
    </div>
  );
}
