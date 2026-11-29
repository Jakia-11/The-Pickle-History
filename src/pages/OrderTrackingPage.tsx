import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, PackageCheck, Search } from 'lucide-react';
import { DELIVERY_ZONES, ORDER_STATUS_STEPS, formatBdt } from '../../shared/constants.ts';
import type { OrderTrackingResult } from '../../shared/types.ts';
import { api } from '../lib/api.ts';
import { useStore } from '../contexts/StoreContext.tsx';
import { Button } from '../components/Button.tsx';

export function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const { isDemoMode, trackDemoOrder, showToast } = useStore();

  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracking, setTracking] = useState<OrderTrackingResult | null>(null);

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setTracking(null);
    setLoading(true);

    try {
      if (isDemoMode) {
        const res = trackDemoOrder(orderNumber, phone);
        if (!res) {
          throw new Error(
            'No matching order found in this demo session. Check your Order ID (e.g. PS-2026-000101) and phone number.'
          );
        }
        setTracking(res);
      } else {
        const res = await api.trackOrder({
          order_number: orderNumber.trim(),
          phone: phone.trim(),
        });
        setTracking(res.tracking);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to look up order.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }

  const activeStepIdx = tracking
    ? ORDER_STATUS_STEPS.findIndex((s) => s.key === tracking.status)
    : -1;

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-12">
      <div className="text-center">
        <p className="text-xs font-semibold text-[#B23B15]">Live Cellar Dispatch</p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#301102]">
          Track Your Pickle Order
        </h1>
        <p className="mt-2 text-sm text-[#51443E]">
          Enter your Order ID and the mobile number used at checkout. No login required.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="mt-8 rounded-md border border-[#E8DCC4] bg-white p-6 space-y-4 shadow-warm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-[#51443E]">Order ID *</span>
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="PS-2026-000101"
              className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm text-[#1D1C16]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#51443E]">Mobile Number *</span>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm text-[#1D1C16]"
            />
          </label>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-sm border border-[#B23B15]/40 bg-[#FFF5F5] px-3.5 py-2.5 text-xs font-medium text-[#93000A]"
          >
            {error}
          </div>
        )}

        <Button type="submit" size="lg" isLoading={loading} className="w-full">
          <Search className="h-4 w-4" />
          Check Status
        </Button>
      </form>

      {tracking && (
        <div className="mt-8 rounded-md border border-[#E8DCC4] bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8DCC4] pb-4">
            <div>
              <p className="text-xs text-[#84746D]">Order Number</p>
              <p className="font-serif text-xl font-semibold text-[#301102] tabular-nums">
                {tracking.order_number}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#84746D]">
                {tracking.item_count} jar{tracking.item_count === 1 ? '' : 's'} ·{' '}
                {DELIVERY_ZONES[tracking.delivery_zone]?.label}
              </p>
              <p className="text-base font-bold text-[#301102] tabular-nums">
                {formatBdt(tracking.total_bdt)}
              </p>
            </div>
          </div>

          {tracking.status === 'cancelled' ? (
            <div className="rounded-sm bg-[#FFF5F5] border border-[#B23B15]/30 p-4 text-sm text-[#93000A]">
              This order was cancelled. Please contact our Dhaka kitchen if you need assistance.
            </div>
          ) : (
            <ol className="space-y-4">
              {ORDER_STATUS_STEPS.map((step, idx) => {
                const completed = idx <= activeStepIdx;
                return (
                  <li key={step.key} className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        completed
                          ? 'bg-[#556B2F] text-white'
                          : 'bg-[#F4EBD9] text-[#84746D] border border-[#E8DCC4]'
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <PackageCheck className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          completed ? 'text-[#301102]' : 'text-[#84746D]'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-xs text-[#51443E]">{step.description}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
