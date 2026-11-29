import { WHATSAPP_DEFAULT_NUMBER, formatBdt } from '../../shared/constants.ts';

function getWhatsAppNumber(): string {
  const configured = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(/[^\d]/g, '');
  return configured && configured.length >= 10 ? configured : WHATSAPP_DEFAULT_NUMBER;
}

export function buildWhatsAppOrderUrl(params?: {
  productName?: string;
  sizeLabel?: string;
  quantity?: number;
  priceBdt?: number;
  customMessage?: string;
}): string {
  const num = getWhatsAppNumber();
  let message = 'Assalamu Alaikum! I would like to order from The Pickle Story.';

  if (params?.customMessage) {
    message = params.customMessage;
  } else if (params?.productName) {
    const qty = params.quantity ?? 1;
    const size = params.sizeLabel ? ` (${params.sizeLabel})` : '';
    const pricePart = params.priceBdt ? ` — ${formatBdt(params.priceBdt * qty)}` : '';
    message = `Assalamu Alaikum! I want to order ${qty}x ${params.productName}${size}${pricePart} from The Pickle Story.`;
  }

  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}
