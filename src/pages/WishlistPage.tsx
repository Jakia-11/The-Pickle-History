import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useStore } from '../contexts/StoreContext.tsx';
import { Button } from '../components/Button.tsx';
import { EmptyState } from '../components/EmptyState.tsx';
import { ProductCard } from '../components/ProductCard.tsx';

export function WishlistPage() {
  const { wishlistItems } = useStore();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-[#E8DCC4] pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#301102]">
          Saved Jars (Wishlist)
        </h1>
        <p className="mt-1 text-sm text-[#51443E]">
          Your bookmarked seasonal batches and family favorites.
        </p>
      </div>

      <div className="mt-8">
        {wishlistItems.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No jars saved yet"
            description="Tap the heart icon on any pickle jar to keep it here for your next order."
            action={<Button onClick={() => navigate('/shop')}>Explore the Cellar</Button>}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map((item) => (
              <ProductCard key={item.id} product={item.product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
