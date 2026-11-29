export const BUNDLE_SIZE = 3;
export const BUNDLE_DISCOUNT_PERCENT = 15; // Single source of truth for 3-Jar Bundle discount

export const DELIVERY_ZONES = {
  inside_dhaka: {
    id: 'inside_dhaka' as const,
    label: 'Inside Dhaka City',
    labelBn: 'ঢাকার ভেতরে',
    feeBdt: 60,
    eta: '24–48 hours',
  },
  outside_dhaka: {
    id: 'outside_dhaka' as const,
    label: 'Outside Dhaka (All Districts)',
    labelBn: 'ঢাকার বাইরে (সারা দেশ)',
    feeBdt: 120,
    eta: '3–5 business days',
  },
} as const;

export type DeliveryZoneId = keyof typeof DELIVERY_ZONES;

export const PAYMENT_METHODS = {
  cod: {
    id: 'cod' as const,
    label: 'Cash on Delivery',
    labelBn: 'ক্যাশ অন ডেলিভারি',
    description: 'Pay in cash when your glass jars arrive at your doorstep.',
    requiresTrxId: false,
  },
  bkash: {
    id: 'bkash' as const,
    label: 'bKash (Demo)',
    labelBn: 'বিকাশ পেমেন্ট',
    description: 'Demo checkout only — enter any sample TrxID to preview the flow.',
    requiresTrxId: true,
  },
  nagad: {
    id: 'nagad' as const,
    label: 'Nagad (Demo)',
    labelBn: 'নগদ পেমেন্ট',
    description: 'Demo checkout only — enter any sample TrxID to preview the flow.',
    requiresTrxId: true,
  },
} as const;

export type PaymentMethodId = keyof typeof PAYMENT_METHODS;

export const ORDER_STATUS_STEPS = [
  { key: 'placed', label: 'Order Placed', description: 'Received at our Dhaka cellar' },
  { key: 'packed', label: 'Packed', description: 'Glass jars cushioned in jute wrap' },
  { key: 'out_for_delivery', label: 'Out for Delivery', description: 'Rider on the way to your address' },
  { key: 'delivered', label: 'Delivered', description: 'Enjoy with warm khichuri or dal-bhat' },
] as const;

export type OrderStatus = 'placed' | 'packed' | 'out_for_delivery' | 'delivered' | 'cancelled';

export const MEAL_PAIRINGS = [
  'Khichuri',
  'Kacchi Biryani',
  'Dal-Bhat',
  'Paratha',
  'Panta Ilish',
  'Tehari',
  'Bhuna Khichuri',
] as const;

export const HOME_MEAL_PAIRING_FILTERS = [
  'Khichuri',
  'Kacchi Biryani',
  'Dal-Bhat',
  'Paratha',
  'Panta Ilish',
] as const;

export const MAX_QTY_PER_LINE = 10;
export const MAX_CART_LINES = 30;
export const WHATSAPP_DEFAULT_NUMBER = '8801700000000';

// Bangladeshi mobile format: 01XXXXXXXXX or +8801XXXXXXXXX or 8801XXXXXXXXX
export const BD_PHONE_REGEX = /^(?:\+?880|0)1[3-9]\d{8}$/;

export function normalizeBdPhone(phone: string): string {
  const cleaned = phone.replace(/[\s()-]/g, '');
  if (cleaned.startsWith('+880')) {
    return `0${cleaned.slice(4)}`;
  }
  if (cleaned.startsWith('880') && cleaned.length === 13) {
    return `0${cleaned.slice(3)}`;
  }
  return cleaned;
}

export function formatBdt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString('en-US')}`;
}
