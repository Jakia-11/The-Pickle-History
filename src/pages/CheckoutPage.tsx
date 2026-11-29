import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Info, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import {
  DELIVERY_ZONES,
  PAYMENT_METHODS,
  type DeliveryZoneId,
  type PaymentMethodId,
  formatBdt,
} from '../../shared/constants.ts';
import { checkoutSchema } from '../../shared/schemas.ts';
import { api } from '../lib/api.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useStore } from '../contexts/StoreContext.tsx';
import { Button } from '../components/Button.tsx';
import { EmptyState } from '../components/EmptyState.tsx';

export function CheckoutPage() {
  const { user, isLiveAuth } = useAuth();
  const { cart, isDemoMode, demoProfile, placeDemoOrder, showToast } = useStore();
  const navigate = useNavigate();

  const { data: profileData } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: api.getProfile,
    enabled: !isDemoMode && isLiveAuth && Boolean(user && !user.isDemoUser),
  });

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZoneId>('inside_dhaka');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('cod');
  const [paymentTxnId, setPaymentTxnId] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    const p = isDemoMode ? demoProfile : profileData?.profile;
    if (p) {
      if (p.full_name && !customerName) setCustomerName(p.full_name);
      if (p.phone && !customerPhone) setCustomerPhone(p.phone);
      if (p.saved_address && !customerAddress) setCustomerAddress(p.saved_address);
      if (p.delivery_zone) setDeliveryZone(p.delivery_zone);
    }
  }, [isDemoMode, demoProfile, profileData]);

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="No jars in your cart yet"
          description="Add a jar or build a 3-Jar Box before checking out."
          action={
            <Link to="/shop">
              <Button>Browse Pickles</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const deliveryFee = DELIVERY_ZONES[deliveryZone].feeBdt;
  const grandTotal = cart.total_bdt + deliveryFee;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldError(null);

    const payload = {
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      customer_address: customerAddress.trim(),
      delivery_zone: deliveryZone,
      payment_method: paymentMethod,
      payment_txn_id: paymentMethod === 'cod' ? null : paymentTxnId.trim(),
      gift_note: giftNote.trim() || null,
    };

    const parsed = checkoutSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message || 'Please check your delivery details.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeDemoOrder(payload);
      showToast(`Order ${order.order_number} placed!`);
      navigate(`/order-confirmation/${encodeURIComponent(order.order_number)}`, {
        state: { order },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete checkout.';
      setFieldError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-[#E8DCC4] pb-6">
        <div className="inline-flex items-center gap-2 rounded-sm bg-[#F4EBD9] border border-[#E8DCC4] px-3 py-1 text-xs font-semibold text-[#4A2511]">
          <Info className="h-3.5 w-3.5 text-[#D99B26]" />
          Demo checkout, no payment is taken
        </div>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#301102]">
          Delivery &amp; Demo Checkout
        </h1>
        <p className="mt-1 text-sm text-[#51443E]">
          Guest-friendly checkout—just your name, Bangladeshi mobile number, and delivery address.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Details */}
          <section className="rounded-md border border-[#E8DCC4] bg-white p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#301102]">
              1. Recipient &amp; Delivery Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-[#51443E]">Full Name *</span>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Ayesha Rahman"
                  className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm text-[#1D1C16]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#51443E]">
                  Bangladeshi Mobile Number *
                </span>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm text-[#1D1C16]"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-[#51443E]">
                Full Street Address (House, Road, Block, Area, City) *
              </span>
              <textarea
                rows={3}
                required
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="House 14, Road 6, Dhanmondi, Dhaka 1205"
                className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm text-[#1D1C16]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#51443E]">
                Delivery Instructions / Gift Note (Optional)
              </span>
              <input
                type="text"
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="e.g. Ring bell twice, or write Eid Mubarak on card"
                className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm text-[#1D1C16]"
              />
            </label>
          </section>

          {/* Delivery Zone */}
          <section className="rounded-md border border-[#E8DCC4] bg-white p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#301102]">
              2. Delivery Zone
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.values(DELIVERY_ZONES).map((zone) => {
                const selected = deliveryZone === zone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setDeliveryZone(zone.id)}
                    className={`flex flex-col items-start rounded-sm border p-4 text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-[#D99B26] bg-[#F4EBD9] ring-1 ring-[#D99B26]'
                        : 'border-[#E8DCC4] bg-[#FAF5EB]/50 hover:border-[#4A2511]/40'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-semibold text-sm text-[#301102]">{zone.label}</span>
                      <span className="font-bold text-sm text-[#4A2511] tabular-nums">
                        {formatBdt(zone.feeBdt)}
                      </span>
                    </div>
                    <span className="mt-1 text-xs text-[#51443E]">
                      {zone.labelBn} · {zone.eta}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Payment Method (Demo Only) */}
          <section className="rounded-md border border-[#E8DCC4] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-semibold text-[#301102]">
                3. পেমেন্ট পদ্ধতি (Demo Payment Method)
              </h2>
              <span className="text-xs font-semibold text-[#B23B15]">
                Demo checkout, no payment is taken
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {Object.values(PAYMENT_METHODS).map((method) => {
                const selected = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    className={`flex flex-col items-start rounded-sm border p-3.5 text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-[#D99B26] bg-[#F4EBD9] ring-1 ring-[#D99B26]'
                        : 'border-[#E8DCC4] bg-[#FAF5EB]/50 hover:border-[#4A2511]/40'
                    }`}
                  >
                    <span className="text-sm font-semibold text-[#301102]">{method.label}</span>
                    <span className="mt-0.5 text-[11px] text-[#51443E]">{method.labelBn}</span>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#51443E]">
              {PAYMENT_METHODS[paymentMethod].description}
            </p>

            {PAYMENT_METHODS[paymentMethod].requiresTrxId && (
              <label className="block pt-1">
                <span className="text-xs font-semibold text-[#51443E]">
                  Demo {paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Transaction ID (TrxID) *
                </span>
                <input
                  type="text"
                  required
                  value={paymentTxnId}
                  onChange={(e) => setPaymentTxnId(e.target.value)}
                  placeholder="e.g. DEMO9X42BK"
                  className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm text-[#1D1C16]"
                />
              </label>
            )}
          </section>

          {fieldError && (
            <div
              role="alert"
              className="rounded-md border border-[#B23B15]/40 bg-[#FFF5F5] px-4 py-3 text-sm font-medium text-[#93000A]"
            >
              {fieldError}
            </div>
          )}
        </div>

        {/* Right: Order Totals */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-md border border-[#E8DCC4] bg-white p-6 space-y-5 shadow-warm">
          <h2 className="font-serif text-xl font-semibold text-[#301102] border-b border-[#E8DCC4] pb-3">
            Order Review ({cart.item_count} jars)
          </h2>

          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1 text-sm">
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-2 text-[#51443E]">
                <span className="truncate">
                  {item.quantity}× {item.product.name} ({item.size.label})
                </span>
                <span className="font-semibold text-[#301102] tabular-nums shrink-0">
                  {formatBdt(item.size.price_bdt * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-[#E8DCC4] pt-4 text-sm">
            <div className="flex justify-between text-[#51443E]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatBdt(cart.subtotal_bdt)}</span>
            </div>
            {cart.bundle_discount_bdt > 0 && (
              <div className="flex justify-between text-[#556B2F] font-semibold">
                <span>Bundle Savings</span>
                <span className="tabular-nums">-{formatBdt(cart.bundle_discount_bdt)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#51443E]">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5" />
                Delivery ({DELIVERY_ZONES[deliveryZone].label})
              </span>
              <span className="tabular-nums">{formatBdt(deliveryFee)}</span>
            </div>
            <div className="flex justify-between border-t border-[#E8DCC4] pt-3 text-lg font-bold text-[#301102]">
              <span>Grand Total</span>
              <span className="tabular-nums">{formatBdt(grandTotal)}</span>
            </div>
          </div>

          <Button type="submit" size="lg" isLoading={submitting} className="w-full">
            <ShieldCheck className="h-4 w-4" />
            Place Demo Order ({formatBdt(grandTotal)})
          </Button>

          <p className="text-center text-[11px] text-[#84746D]">
            Demo checkout only — no real money is charged. You can track your order immediately after placing it.
          </p>
        </aside>
      </form>
    </div>
  );
}
