import { z } from 'zod';
import { BD_PHONE_REGEX, BUNDLE_SIZE, MAX_QTY_PER_LINE } from './constants.ts';

export const bdPhoneSchema = z
  .string()
  .trim()
  .regex(BD_PHONE_REGEX, 'Please enter a valid Bangladeshi mobile number (e.g. 017XXXXXXXX)');

export const uuidSchema = z.string().uuid('Invalid identifier format');

export const deliveryZoneSchema = z.enum(['inside_dhaka', 'outside_dhaka']);

export const paymentMethodSchema = z.enum(['cod', 'bkash', 'nagad']);

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  phone: bdPhoneSchema,
  saved_address: z.string().trim().min(5, 'Please enter a complete delivery address').max(300),
  delivery_zone: deliveryZoneSchema,
});

export const addToCartSchema = z.object({
  size_id: z.string().min(1, 'Please select a jar size'),
  quantity: z.number().int().min(1).max(MAX_QTY_PER_LINE).default(1),
});

export const addBundleToCartSchema = z.object({
  size_ids: z
    .array(z.string().min(1))
    .length(BUNDLE_SIZE, `A custom bundle requires exactly ${BUNDLE_SIZE} jars`),
  gift_note: z.string().trim().max(240).optional().nullable(),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(1, 'Minimum quantity is 1').max(MAX_QTY_PER_LINE),
});

export const bundleQuoteSchema = z.object({
  size_ids: z
    .array(z.string().min(1))
    .length(BUNDLE_SIZE, `Select exactly ${BUNDLE_SIZE} jars to calculate bundle savings`),
});

export const wishlistAddSchema = z.object({
  product_id: z.string().min(1, 'Product ID is required'),
});

export const checkoutSchema = z
  .object({
    customer_name: z.string().trim().min(2, 'Full name is required').max(100),
    customer_phone: bdPhoneSchema,
    customer_address: z
      .string()
      .trim()
      .min(8, 'Please enter your house, road, and area details')
      .max(350),
    delivery_zone: deliveryZoneSchema,
    payment_method: paymentMethodSchema,
    payment_txn_id: z.string().trim().max(64).optional().nullable(),
    gift_note: z.string().trim().max(240).optional().nullable(),
    items: z
      .array(
        z.object({
          size_id: z.string().min(1),
          quantity: z.number().int().min(1).max(MAX_QTY_PER_LINE),
          bundle_group: z.string().max(64).optional().nullable(),
        })
      )
      .optional(),
  })
  .superRefine((data, ctx) => {
    if ((data.payment_method === 'bkash' || data.payment_method === 'nagad') && (!data.payment_txn_id || data.payment_txn_id.trim().length < 4)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['payment_txn_id'],
        message: 'Please enter a demo Transaction ID (min 4 characters) for bKash or Nagad.',
      });
    }
  });

export const orderTrackSchema = z.object({
  order_number: z
    .string()
    .trim()
    .min(4, 'Enter your Order ID (e.g. PS-2026-000101)')
    .max(40),
  phone: bdPhoneSchema,
});

export const newsletterSchema = z.object({
  contact: z
    .string()
    .trim()
    .min(5, 'Enter a valid email or Bangladeshi mobile number')
    .max(120)
    .refine(
      (val) => BD_PHONE_REGEX.test(val) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      'Enter a valid Bangladeshi phone number (01XXXXXXXXX) or email address'
    ),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  phone_or_email: z.string().trim().min(5, 'Please enter your phone or email').max(120),
  subject: z.string().trim().min(3, 'Subject is required').max(140),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
});

export const productQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  collection: z.string().trim().max(80).optional(),
  pairing: z.string().trim().max(60).optional(),
  minSpice: z.coerce.number().int().min(1).max(5).optional(),
  maxSpice: z.coerce.number().int().min(1).max(5).optional(),
  minTang: z.coerce.number().int().min(1).max(5).optional(),
  maxTang: z.coerce.number().int().min(1).max(5).optional(),
  minSweet: z.coerce.number().int().min(1).max(5).optional(),
  maxSweet: z.coerce.number().int().min(1).max(5).optional(),
  sort: z.enum(['popular', 'newest', 'price_asc', 'price_desc', 'spiciest']).default('popular'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(24),
});
