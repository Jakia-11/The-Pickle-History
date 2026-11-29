import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useStore } from '../contexts/StoreContext.tsx';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Collections' },
  { to: '/bundle', label: 'Bundle Builder' },
  { to: '/story', label: 'Our Story' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { user } = useAuth();
  const { isDemoMode, cart, wishlistIds, openCartDrawer } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  }

  return (
    <div className="sticky top-0 z-40">
      {isDemoMode ? (
        <div className="bg-[#301102] text-[#FAF5EB] px-4 py-1.5 text-center text-xs font-medium">
          Demo preview: sample data, not connected to a database. Carts and orders will not be saved.
        </div>
      ) : (
        <div className="bg-[#4A2511] text-[#FAF5EB] px-4 py-1.5 text-center text-xs font-medium">
          Sun-cured in Dhaka · Inside Dhaka delivery ৳60 · Save 15% on any 3-Jar Bundle
        </div>
      )}

      <header className="border-b border-[#E8DCC4] bg-[#FAF5EB]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#301102] whitespace-nowrap shrink-0"
          >
            The Pickle Story
          </Link>

          {/* Zone 2: Primary Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#51443E]"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors hover:text-[#301102] ${
                    isActive
                      ? 'text-[#301102] font-semibold underline decoration-[#D99B26] decoration-2 underline-offset-8'
                      : ''
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search jars"
              className="flex h-10 w-10 items-center justify-center rounded-sm text-[#4A2511] hover:bg-[#F4EBD9] cursor-pointer transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative hidden sm:flex h-10 w-10 items-center justify-center rounded-sm text-[#4A2511] hover:bg-[#F4EBD9] transition-colors"
            >
              <Heart className="h-4 w-4" />
              {wishlistIds.size > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D99B26] px-1 text-[10px] font-bold text-[#301102] tabular-nums">
                  {wishlistIds.size}
                </span>
              )}
            </Link>

            <Link
              to={user ? '/profile' : '/auth'}
              aria-label={user ? 'My Account' : 'Sign In'}
              className="hidden sm:flex h-10 w-10 items-center justify-center rounded-sm text-[#4A2511] hover:bg-[#F4EBD9] transition-colors"
            >
              <User className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={`Open cart with ${cart.item_count} items`}
              className="relative inline-flex items-center gap-2 rounded-sm bg-[#4A2511] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#381B0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Jar ({cart.item_count})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="flex lg:hidden h-10 w-10 items-center justify-center rounded-sm text-[#4A2511] hover:bg-[#F4EBD9] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E8DCC4] bg-white px-4 py-3">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-[1280px] items-center gap-2"
            >
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search mango, Sylheti naga, beef achar, khichuri..."
                autoFocus
                className="flex-1 rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2 text-sm text-[#1D1C16] placeholder:text-[#84746D]"
              />
              <button
                type="submit"
                className="rounded-sm bg-[#4A2511] px-4 py-2 text-sm font-semibold text-white hover:bg-[#381B0B] cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Collapsible Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E8DCC4] bg-[#FAF5EB] px-4 py-4 lg:hidden space-y-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block rounded-sm px-3 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-[#4A2511] text-white' : 'text-[#301102] hover:bg-[#F4EBD9]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E8DCC4]">
              <Link
                to="/track"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-sm border border-[#E8DCC4] bg-white px-3 py-2 text-center text-xs font-semibold text-[#4A2511]"
              >
                Track Order
              </Link>
              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-sm border border-[#E8DCC4] bg-white px-3 py-2 text-center text-xs font-semibold text-[#4A2511]"
              >
                Wishlist ({wishlistIds.size})
              </Link>
              <Link
                to={user ? '/profile' : '/auth'}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-sm border border-[#E8DCC4] bg-white px-3 py-2 text-center text-xs font-semibold text-[#4A2511]"
              >
                {user ? 'Account' : 'Sign In'}
              </Link>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
