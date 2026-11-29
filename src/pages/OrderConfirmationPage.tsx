import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, PackageCheck, Sparkles, UserPlus } from 'lucide-react';
import { DELIVERY_ZONES, PAYMENT_METHODS, formatBdt } from '../../shared/constants.ts';
import type { Order } from '../../shared/types.ts';
import { api } from '../lib/api.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useStore } from '../contexts/StoreContext.tsx';
import { Button } from '../components/Button.tsx';
import { PageSkeleton } from '../components/Skeleton.tsx';

export function OrderConfirmationPage() {
  const { orderNumber = '' } = useParams();
  const location = useLocation();
  const stateOrder = (location.state as { order?: Order } | null)?.order;
  const { user, googleOAuthEnabled, upgradeGuestWithEmail, upgradeGuestWithGoogle } = useAuth();
  const { isDemoMode, demoOrders, showToast } = useStore();

  const { data, isLoading } = useQuery({
    queryKey: ['order', orderNumber],
    queryFn: () => api.getOrderById(orderNumber),
    enabled: !stateOrder && !isDemoMode && Boolean(orderNumber),
  });

  const order: Order | undefined =
    stateOrder ||
    (isDemoMode
      ? demoOrders.find((o) => o.order_number === orderNumber)
      : data?.order);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [upgrading, setUpgrading] = useState(false);
  const [upgraded, setUpgraded] = useState(false);

  async function handleGuestUpgrade(e: React.FormEvent) {
    e.preventDefault();
    setUpgrading(true);
    try {
      await upgradeGuestWithEmail(email.trim(), password, order?.customer_name);
      setUpgraded(true);
      showToast('Account upgraded! Your order history & saved address are now linked.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to upgrade guest account', 'error');
    } finally {
      setUpgrading(false);
    }
  }

  if (isLoading && !order) return <PageSkeleton />;

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#301102]">
          Order {orderNumber} Confirmed
        </h1>
        <p className="mt-2 text-sm text-[#51443E]">
          Use your Order ID and phone number on the Order Tracking page anytime.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/track">
            <Button>Track Order</Button>
          </Link>
          <Link to="/shop">
            <Button variant="secondary">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 space-y-8">
      <div className="rounded-md border border-[#E8DCC4] bg-white p-6 sm:p-8 shadow-warm">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-8 w-8 text-[#556B2F] shrink-0" />
          <div>
            <p className="text-xs font-semibold text-[#556B2F] uppercase">
              Demo Order Confirmed
            </p>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#301102]">
              Dhonnobad, {order.customer_name}!
            </h1>
            <p className="mt-1 text-sm text-[#51443E]">
              Your Order ID is{' '}
              <span className="font-bold text-[#301102] tabular-nums">{order.order_number}</span>.
              Save this number to check live dispatch status anytime.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-b border-[#E8DCC4] py-4 text-xs">
          <div>
            <p className="text-[#84746D]">Delivery Zone</p>
            <p className="mt-0.5 font-semibold text-[#301102]">
              {DELIVERY_ZONES[order.delivery_zone]?.label || order.delivery_zone}
            </p>
          </div>
          <div>
            <p className="text-[#84746D]">Payment Method</p>
            <p className="mt-0.5 font-semibold text-[#301102]">
              {PAYMENT_METHODS[order.payment_method]?.label || order.payment_method}
              {order.payment_txn_id ? ` · ${order.payment_txn_id}` : ''}
            </p>
          </div>
          <div>
            <p className="text-[#84746D]">Total Amount</p>
            <p className="mt-0.5 font-bold text-[#301102] tabular-nums">
              {formatBdt(order.total_bdt)}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2.5 text-sm">
          <h2 className="font-serif text-lg font-semibold text-[#301102]">Jars in This Order</h2>
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between gap-2 text-[#51443E]">
              <span>
                {item.quantity}× {item.product_name_snapshot} ({item.size_label})
              </span>
              <span className="font-semibold text-[#301102] tabular-nums">
                {formatBdt(item.line_total_bdt)}
              </span>
            </div>
          ))}
          <div className="pt-2 border-t border-[#E8DCC4] space-y-1 text-xs text-[#51443E]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatBdt(order.subtotal_bdt)}</span>
            </div>
            {order.bundle_discount_bdt > 0 && (
              <div className="flex justify-between text-[#556B2F] font-semibold">
                <span>Bundle Savings</span>
                <span className="tabular-nums">-{formatBdt(order.bundle_discount_bdt)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span className="tabular-nums">{formatBdt(order.delivery_fee_bdt)}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={`/track?order=${encodeURIComponent(order.order_number)}`}>
            <Button variant="primary">
              <PackageCheck className="h-4 w-4" />
              Track Order Status
            </Button>
          </Link>
          <Link to="/shop">
            <Button variant="secondary">Continue Browsing</Button>
          </Link>
        </div>
      </div>

      {/* In-Place Guest Account Upgrade Card */}
      {(!user || user.isGuest) && !upgraded && (
        <div className="rounded-md border border-[#D99B26] bg-[#F4EBD9] p-6 space-y-4">
          <div className="flex items-start gap-3">
            <UserPlus className="h-6 w-6 text-[#4A2511] shrink-0" />
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#301102]">
                Save This Order &amp; Address for Next Time
              </h2>
              <p className="mt-1 text-sm text-[#51443E]">
                You ordered as a guest. Link an email &amp; password below to upgrade your guest account in place—keeping your order history and enabling one-click reorders.
              </p>
            </div>
          </div>

          <form onSubmit={handleGuestUpgrade} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="rounded-sm border border-[#E8DCC4] bg-white px-3 py-2 text-sm text-[#1D1C16]"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Choose password (6+ chars)"
              className="rounded-sm border border-[#E8DCC4] bg-white px-3 py-2 text-sm text-[#1D1C16]"
            />
            <Button type="submit" isLoading={upgrading}>
              <Sparkles className="h-4 w-4" />
              Save My Account
            </Button>
          </form>

          {googleOAuthEnabled && (
            <button
              type="button"
              onClick={() => upgradeGuestWithGoogle()}
              className="text-xs font-semibold text-[#4A2511] underline cursor-pointer"
            >
              Or link with Google account instead
            </button>
          )}
        </div>
      )}
    </div>
  );
}
