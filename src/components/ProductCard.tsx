import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { formatBdt } from '../../shared/constants.ts';
import type { Product } from '../../shared/types.ts';
import { useStore } from '../contexts/StoreContext.tsx';
import { Button } from './Button.tsx';
import { ProductImage } from './ProductImage.tsx';
import { TasteMeter } from './TasteMeter.tsx';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, wishlistIds, showToast } = useStore();
  const [adding, setAdding] = useState(false);

  const defaultSize = product.sizes.find((s) => s.stock_qty > 0) || product.sizes[0];
  const isOutOfStock = product.stock_status === 'out_of_stock' || product.sizes.every((s) => s.stock_qty <= 0);
  const isWishlisted = wishlistIds.has(product.id);

  async function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!defaultSize || isOutOfStock) return;
    setAdding(true);
    try {
      await addToCart(defaultSize.id, 1);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to add jar', 'error');
    } finally {
      setAdding(false);
    }
  }

  async function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    try {
      await toggleWishlist(product);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update wishlist', 'error');
    }
  }

  return (
    <article className="group flex flex-col rounded-md border border-[#E8DCC4] bg-white transition-all duration-150 hover:-translate-y-0.5 hover:border-[#D99B26] hover:shadow-[0_12px_28px_-6px_rgba(74,37,17,0.12)] overflow-hidden">
      <div className="relative aspect-square bg-[#F4EBD9] overflow-hidden">
        <Link to={`/shop/${product.slug}`} className="block h-full w-full">
          <ProductImage
            src={product.image_urls[0]}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#4A2511] shadow-sm transition-colors hover:bg-white cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 ${isWishlisted ? 'fill-[#B23B15] text-[#B23B15]' : 'text-[#4A2511]'}`}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#84746D]">
          <span>{product.batch_number}</span>
          <span aria-hidden="true">·</span>
          <span>{product.regional_origin}</span>
          {product.spice_score === 5 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#B23B15]">Extreme Heat</span>
            </>
          )}
          {isOutOfStock && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#B23B15]">Sold Out</span>
            </>
          )}
        </div>

        <Link to={`/shop/${product.slug}`} className="mt-1.5 block">
          <h3 className="font-serif text-lg font-semibold leading-snug text-[#301102] group-hover:text-[#4A2511]">
            {product.name}
          </h3>
        </Link>

        {product.subtitle_bn && (
          <p className="mt-0.5 text-xs text-[#51443E]">{product.subtitle_bn}</p>
        )}

        <div className="mt-3 pt-3 border-t border-[#E8DCC4]/70">
          <TasteMeter
            spice={product.spice_score}
            tangy={product.tangy_score}
            sweet={product.sweet_score}
            compact
          />
        </div>

        <p className="mt-3 text-xs text-[#51443E]">
          <span className="font-semibold text-[#4A2511]">Pairs with:</span>{' '}
          {product.meal_pairings.slice(0, 3).join(', ')}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-base font-bold text-[#301102] tabular-nums">
              {defaultSize ? formatBdt(defaultSize.price_bdt) : '—'}
            </p>
            <p className="text-[11px] text-[#84746D]">
              {defaultSize ? defaultSize.label : 'Unavailable'}
            </p>
          </div>

          <Button
            variant={isOutOfStock ? 'secondary' : 'primary'}
            size="sm"
            disabled={isOutOfStock}
            isLoading={adding}
            onClick={handleQuickAdd}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            {isOutOfStock ? 'Sold Out' : 'Quick Add'}
          </Button>
        </div>
      </div>
    </article>
  );
}
