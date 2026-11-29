import { MessageCircle } from 'lucide-react';
import { buildWhatsAppOrderUrl } from '../lib/whatsapp.ts';

export function FloatingWhatsApp() {
  return (
    <a
      href={buildWhatsAppOrderUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Quick order via WhatsApp"
      className="fixed bottom-5 left-5 z-30 hidden md:inline-flex items-center gap-2 rounded-full bg-[#1E5E3A] px-4 py-2.5 text-xs font-semibold text-white shadow-warm-hover hover:bg-[#174B2E] transition-transform hover:-translate-y-0.5"
    >
      <MessageCircle className="h-4 w-4" aria-hidden="true" />
      <span>WhatsApp Order</span>
    </a>
  );
}
