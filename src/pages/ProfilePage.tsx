import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LogOut, Package, RotateCcw, Save, UserCheck } from 'lucide-react';
import { DELIVERY_ZONES, type DeliveryZoneId, formatBdt } from '../../shared/constants.ts';
import { profileUpdateSchema } from '../../shared/schemas.ts';
import type { Order } from '../../shared/types.ts';
import { api } from '../lib/api.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useStore } from '../contexts/StoreContext.tsx';
import { Button } from '../components/Button.tsx';
import { EmptyState } from '../components/EmptyState.tsx';
import { PageSkeleton } from '../components/Skeleton.tsx';

export function ProfilePage() {
  const { user, signOut, isLiveAuth } = useAuth();
  const {
    isDemoMode,
    demoOrders,
    demoProfile,
    updateDemoProfile,
    addToCart,
    showToast,
    openCartDrawer,
  } = useStore();
  const navigate = useNavigate();

  const { data: profileData, isLoading: profileLoading } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: api.getProfile,
    enabled: !isDemoMode && isLiveAuth && Boolean(user && !user.isDemoUser),
  });

  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: api.getOrders,
    enabled: !isDemoMode && isLiveAuth && Boolean(user && !user.isDemoUser),
  });

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZoneId>('inside_dhaka');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const p = isDemoMode ? demoProfile : profileData?.profile;
    if (p) {
      setFullName(p.full_name || user?.fullName || '');
      setPhone(p.phone || '');
      setAddress(p.saved_address || '');
      setDeliveryZone(p.delivery_zone || 'inside_dhaka');
    }
  }, [isDemoMode, demoProfile, profileData, user?.fullName]);

  const orders: Order[] = isDemoMode ? demoOrders : ordersData?.orders || [];

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      full_name: fullName.trim(),
      phone: phone.trim(),
      saved_address: address.trim(),
      delivery_zone: deliveryZone,
    };

    const parsed = profileUpdateSchema.safeParse(payload);
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Check your profile details', 'error');
      return;
    }

    setSaving(true);
    try {
      if (isDemoMode) {
        updateDemoProfile({
          full_name: payload.full_name,
          phone: payload.phone,
          saved_address: payload.saved_address,
          delivery_zone: payload.delivery_zone,
        });
      } else {
        await api.updateProfile(payload);
      }
      showToast('Saved your delivery details!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save profile', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleReorder(order: Order) {
    try {
      for (const item of order.items) {
        await addToCart(item.size_id, item.quantity);
      }
      openCartDrawer();
      showToast(`Added ${order.items.length} item(s) from ${order.order_number} to cart`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Some jars may be out of stock', 'error');
    }
  }

  async function handleSignOut() {
    await signOut();
    showToast('Signed out cleanly', 'info');
    navigate('/');
  }

  if (!isDemoMode && (profileLoading || ordersLoading)) {
    return <PageSkeleton />;
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8DCC4] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#556B2F]">
            <UserCheck className="h-4 w-4" />
            <span>{user?.isGuest ? 'Guest Pantry Session' : user?.email || 'Member Account'}</span>
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#301102]">
            My Pantry &amp; Order History
          </h1>
        </div>

        <Button variant="secondary" size="sm" onClick={handleSignOut}>
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Saved Profile Form */}
        <section className="lg:col-span-5 rounded-md border border-[#E8DCC4] bg-white p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#301102]">
            Saved Delivery Address
          </h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-[#51443E]">Full Name</span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ayesha Rahman"
                className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#51443E]">Mobile Number</span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#51443E]">Delivery Zone</span>
              <select
                value={deliveryZone}
                onChange={(e) => setDeliveryZone(e.target.value as DeliveryZoneId)}
                className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3 py-2 text-sm"
              >
                {Object.values(DELIVERY_ZONES).map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.label} ({formatBdt(z.feeBdt)})
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#51443E]">Street Address</span>
              <textarea
                rows={3}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Block, Dhaka"
                className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3 py-2 text-sm"
              />
            </label>

            <Button type="submit" isLoading={saving} className="w-full">
              <Save className="h-4 w-4" />
              Save Address
            </Button>
          </form>
        </section>

        {/* Past Orders */}
        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#301102]">
            Past Orders ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No orders yet"
              description="Once you place an order, your jars and live dispatch status will appear here."
              action={
                <Link to="/shop">
                  <Button>Browse Achar Jars</Button>
                </Link>
              }
            />
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-md border border-[#E8DCC4] bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8DCC4] pb-3">
                  <div>
                    <p className="font-serif text-lg font-semibold text-[#301102] tabular-nums">
                      {order.order_number}
                    </p>
                    <p className="text-xs text-[#51443E]">
                      {new Date(order.created_at).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      · Status:{' '}
                      <span className="font-semibold text-[#556B2F] capitalize">
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </p>
                  </div>
                  <p className="text-lg font-bold text-[#301102] tabular-nums">
                    {formatBdt(order.total_bdt)}
                  </p>
                </div>

                <div className="space-y-1 text-xs text-[#51443E]">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>
                        {item.quantity}× {item.product_name_snapshot} ({item.size_label})
                      </span>
                      <span className="font-semibold text-[#301102] tabular-nums">
                        {formatBdt(item.line_total_bdt)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Button variant="secondary" size="sm" onClick={() => handleReorder(order)}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    One-Click Reorder
                  </Button>
                  <Link
                    to={`/track?order=${encodeURIComponent(order.order_number)}`}
                    className="text-xs font-semibold text-[#4A2511] hover:underline"
                  >
                    Track Dispatch →
                  </Link>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
