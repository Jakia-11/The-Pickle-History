import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.ts';
import { useStore } from '../contexts/StoreContext.tsx';
import { Button } from './Button.tsx';

export function Footer() {
  const { showToast } = useStore();
  const [contact, setContact] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribedMsg, setSubscribedMsg] = useState<string | null>(null);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!contact.trim()) return;
    setSubmitting(true);
    setSubscribedMsg(null);
    try {
      const res = await api.subscribeNewsletter(contact.trim());
      setSubscribedMsg(res.message);
      setContact('');
      showToast('Subscribed to seasonal harvest alerts!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to subscribe', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="border-t border-[#E8DCC4] bg-[#301102] text-[#FAF5EB]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <Link to="/" className="font-serif text-2xl font-semibold text-white">
              The Pickle Story
            </Link>
            <p className="text-sm text-[#E8DCC4]/85 leading-relaxed">
              Sun-cured Bangladeshi achar crafted in small batches on Dhaka rooftops with cold-pressed Pabna mustard oil and zero artificial preservatives.
            </p>
            <p className="text-xs text-[#D99B26] font-medium">
              ঘরের স্বাদ, খাঁটি সরিষার তেল ও রোদে শুকানো আচার
            </p>
          </div>

          {/* Heritage Pantry */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white">Heritage Pantry</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E8DCC4]/85">
              <li>
                <Link to="/shop" className="hover:text-[#D99B26] transition-colors">
                  All Artisanal Jars
                </Link>
              </li>
              <li>
                <Link to="/shop?collection=dadis-rooftop-classics" className="hover:text-[#D99B26] transition-colors">
                  Dadi&apos;s Rooftop Classics
                </Link>
              </li>
              <li>
                <Link to="/shop?collection=naga-reserve" className="hover:text-[#D99B26] transition-colors">
                  Sylheti Naga Reserve
                </Link>
              </li>
              <li>
                <Link to="/bundle" className="hover:text-[#D99B26] transition-colors">
                  Build Your 3-Jar Box (15% Off)
                </Link>
              </li>
              <li>
                <Link to="/story" className="hover:text-[#D99B26] transition-colors">
                  Our Rooftop Craft
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Address */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white">
              ঠিকানা ও যোগাযোগ (Support)
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E8DCC4]/85">
              <li>House 14, Road 6, Dhanmondi, Dhaka 1205</li>
              <li>Daily Dispatch: 9:00 AM – 8:00 PM</li>
              <li>
                <Link to="/track" className="hover:text-[#D99B26] transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#D99B26] transition-colors">
                  Contact Dhaka Kitchen
                </Link>
              </li>
            </ul>

            <div className="mt-5">
              <p className="text-xs font-semibold text-[#D99B26] mb-2">
                পেমেন্ট পদ্ধতি (Accepted Methods)
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-sm border border-[#E8DCC4]/30 bg-white/10 px-2.5 py-1 font-semibold">
                  bKash
                </span>
                <span className="rounded-sm border border-[#E8DCC4]/30 bg-white/10 px-2.5 py-1 font-semibold">
                  Nagad
                </span>
                <span className="rounded-sm border border-[#E8DCC4]/30 bg-white/10 px-2.5 py-1 font-semibold">
                  Cash on Delivery
                </span>
              </div>
            </div>
          </div>

          {/* Seasonal Harvest Alert */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white">
              Seasonal Batch Alerts
            </h3>
            <p className="mt-3 text-sm text-[#E8DCC4]/85 leading-relaxed">
              Get notified first when micro-batches like Amra Kasundi, Chalta, and winter Jolpai leave the rooftop.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 space-y-2.5">
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="017XXXXXXXX or email"
                aria-label="Phone number or email for seasonal alerts"
                className="w-full rounded-sm border border-[#E8DCC4]/40 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-[#E8DCC4]/60"
              />
              <Button variant="accent" size="sm" type="submit" isLoading={submitting} className="w-full">
                Notify Me on Harvest
              </Button>
            </form>
            {subscribedMsg && (
              <p className="mt-2 text-xs text-[#D99B26]">{subscribedMsg}</p>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E8DCC4]/20 pt-6 text-xs text-[#E8DCC4]/70">
          <p>© {new Date().getFullYear()} The Pickle Story Bangladesh. Crafted in small batches.</p>
          <div className="flex items-center gap-5">
            <Link to="/track" className="hover:text-white">
              Order Tracking
            </Link>
            <Link to="/wishlist" className="hover:text-white">
              Wishlist
            </Link>
            <Link to="/auth" className="hover:text-white">
              Account
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
