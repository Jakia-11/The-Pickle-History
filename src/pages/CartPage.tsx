import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { formatBdt } from '../../shared/constants.ts';
import { useStore } from '../contexts/StoreContext.tsx';
import { Button } from '../components/Button.tsx';
import { EmptyState } from '../components/EmptyState.tsx';
import { ProductImage } from '../components/ProductImage.tsx';
import { QuantityStepper } from '../components/QuantityStepper.tsx';

export function CartPage() {
  const { cart, updateCartItemQuantity, removeCartItem, clearCart, showToast } = useStore();
  const navigate = useNavigate();

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your pantry basket is empty"
          description="Discover sun-cured Rajshahi mango, fiery Sylheti Naga, or build a custom 3-Jar Box with 15% off."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={() => navigate('/shop')}>Explore All Achar</Button>
              <Button variant="secondary" onClick={() => navigate('/bundle')}>
                Build a 3-Jar Box
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8DCC4] pb-6">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#301102]">
            Your Pantry Cart
          </h1>
          <p className="mt-1 text-sm text-[#51443E]">
            {cart.item_count} jar{cart.item_count === 1 ? '' : 's'} ready for cushioned glass-jar dispatch.
          </p>
        </div>
        <button
          type="button"
          onClick={() => clearCart()}
          className="text-xs font-semibold text-[#B23B15] hover:underline cursor-pointer"
        >
          Clear Cart
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-md border border-[#E8DCC4] bg-white p-4"
            >
              <Link
                to={`/shop/${item.product.slug}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-sm bg-[#F4EBD9]"
              >
                <ProductImage
                  src={item.product.image_urls[0]}
                  alt={item.product.name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-medium text-[#84746D]">
                  <span>{item.product.batch_number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.product.regional_origin}</span>
                  {item.bundle_id && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#556B2F]">3-Jar Bundle (15% off)</span>
                    </>
                  )}
                </div>

                <Link
                  to={`/shop/${item.product.slug}`}
                  className="mt-1 block font-serif text-lg font-semibold text-[#301102] hover:underline"
                >
                  {item.product.name}
                </Link>
                <p className="text-xs text-[#51443E]">
                  {item.size.label} · {formatBdt(item.size.price_bdt)} each
                </p>
                {item.gift_note && (
                  <p className="mt-1 text-xs italic text-[#51443E]">Gift note: “{item.gift_note}”</p>
                )}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                {item.bundle_id ? (
                  <span className="text-xs font-semibold text-[#51443E] px-2">
                    Qty {item.quantity}
                  </span>
                ) : (
                  <QuantityStepper
                    value={item.quantity}
                    max={Math.min(10, item.size.stock_qty || 10)}
                    onChange={async (q) => {
                      try {
                        await updateCartItemQuantity(item.id, q);
                      } catch (err) {
                        showToast(err instanceof Error ? err.message : 'Unable to update', 'error');
                      }
                    }}
                  />
                )}

                <span className="w-20 text-right text-base font-bold text-[#301102] tabular-nums">
                  {formatBdt(item.size.price_bdt * item.quantity)}
                </span>

                <button
                  type="button"
                  onClick={() => removeCartItem(item.id)}
                  aria-label={`Remove ${item.product.name}`}
                  className="p-2 text-[#84746D] hover:text-[#B23B15] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 rounded-md border border-[#E8DCC4] bg-white p-6 space-y-4 shadow-warm">
          <h2 className="font-serif text-xl font-semibold text-[#301102] border-b border-[#E8DCC4] pb-3">
            Order Summary
          </h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[#51443E]">
              <span>Subtotal</span>
              <span className="font-medium tabular-nums">{formatBdt(cart.subtotal_bdt)}</span>
            </div>
            {cart.bundle_discount_bdt > 0 && (
              <div className="flex justify-between text-[#556B2F] font-semibold">
                <span>Bundle Discount</span>
                <span className="tabular-nums">-{formatBdt(cart.bundle_discount_bdt)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#51443E]">
              <span>Delivery Fee</span>
              <span>৳60 – ৳120</span>
            </div>
            <div className="flex justify-between border-t border-[#E8DCC4] pt-3 text-base font-bold text-[#301102]">
              <span>Estimated Total</span>
              <span className="tabular-nums">{formatBdt(cart.total_bdt)}</span>
            </div>
          </div>

          <Button size="lg" className="w-full" onClick={() => navigate('/checkout')}>
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </Button>

          <Link
            to="/bundle"
            className="block text-center text-xs font-semibold text-[#4A2511] hover:underline pt-1"
          >
            + Add a 3-Jar Custom Box for 15% off
          </Link>
        </aside>
      </div>
    </div>
  );
}
