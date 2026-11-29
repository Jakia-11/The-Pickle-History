import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { formatBdt } from '../../shared/constants.ts';
import { useStore } from '../contexts/StoreContext.tsx';
import { Button } from './Button.tsx';
import { ProductImage } from './ProductImage.tsx';
import { QuantityStepper } from './QuantityStepper.tsx';

export function CartDrawer() {
  const {
    cart,
    isCartDrawerOpen,
    closeCartDrawer,
    updateCartItemQuantity,
    removeCartItem,
    showToast,
  } = useStore();
  const navigate = useNavigate();

  if (!isCartDrawerOpen) return null;

  async function handleQtyChange(id: string, nextQty: number) {
    try {
      await updateCartItemQuantity(id, nextQty);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update quantity', 'error');
    }
  }

  async function handleRemove(id: string) {
    try {
      await removeCartItem(id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to remove item', 'error');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#301102]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping jar cart"
      onClick={closeCartDrawer}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#FAF5EB] border-l border-[#E8DCC4] shadow-warm-hover"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E8DCC4] px-5 py-4 bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#4A2511]" />
            <h2 className="font-serif text-lg font-semibold text-[#301102]">
              Your Pantry Cart ({cart.item_count})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label="Close cart drawer"
            className="flex h-8 w-8 items-center justify-center rounded-sm text-[#51443E] hover:bg-[#F4EBD9] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="h-10 w-10 text-[#84746D]" />
              <p className="mt-3 font-serif text-lg font-semibold text-[#301102]">
                Your basket is empty
              </p>
              <p className="mt-1 text-sm text-[#51443E]">
                Explore our sun-cured mango, garlic, and Sylheti Naga jars.
              </p>
              <Button
                className="mt-5"
                onClick={() => {
                  closeCartDrawer();
                  navigate('/shop');
                }}
              >
                Explore All Achar
              </Button>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 rounded-md border border-[#E8DCC4] bg-white p-3"
              >
                <Link
                  to={`/shop/${item.product.slug}`}
                  onClick={closeCartDrawer}
                  className="h-20 w-20 shrink-0 overflow-hidden rounded-sm bg-[#F4EBD9]"
                >
                  <ProductImage
                    src={item.product.image_urls[0]}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {item.bundle_id && (
                        <p className="text-[11px] font-semibold text-[#556B2F]">
                          3-Jar Bundle Item (15% off applied)
                        </p>
                      )}
                      <Link
                        to={`/shop/${item.product.slug}`}
                        onClick={closeCartDrawer}
                        className="font-serif text-sm font-semibold text-[#301102] hover:underline line-clamp-1"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-xs text-[#51443E]">
                        {item.size.label} · {formatBdt(item.size.price_bdt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      aria-label={`Remove ${item.product.name}`}
                      className="text-[#84746D] hover:text-[#B23B15] p-1 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    {item.bundle_id ? (
                      <span className="text-xs text-[#51443E]">Qty: {item.quantity} (Bundle)</span>
                    ) : (
                      <QuantityStepper
                        value={item.quantity}
                        max={Math.min(10, item.size.stock_qty || 10)}
                        onChange={(q) => handleQtyChange(item.id, q)}
                      />
                    )}
                    <span className="text-sm font-bold text-[#301102] tabular-nums">
                      {formatBdt(item.size.price_bdt * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t border-[#E8DCC4] bg-white p-5 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#51443E]">
                <span>Subtotal</span>
                <span className="font-medium tabular-nums">{formatBdt(cart.subtotal_bdt)}</span>
              </div>
              {cart.bundle_discount_bdt > 0 && (
                <div className="flex justify-between text-[#556B2F] font-medium">
                  <span>3-Jar Bundle Savings</span>
                  <span className="tabular-nums">-{formatBdt(cart.bundle_discount_bdt)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#301102] pt-1.5 border-t border-[#E8DCC4]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatBdt(cart.total_bdt)}</span>
              </div>
              <p className="text-[11px] text-[#84746D]">
                Delivery (Inside Dhaka ৳60 / Outside ৳120) calculated at checkout.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Button
                variant="secondary"
                onClick={() => {
                  closeCartDrawer();
                  navigate('/cart');
                }}
              >
                View Cart
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  closeCartDrawer();
                  navigate('/checkout');
                }}
              >
                Checkout
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
