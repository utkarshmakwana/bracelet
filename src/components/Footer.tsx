import { Check, Lock } from 'lucide-react';
import { useState } from 'react';
import type { ProductCategory } from '../types.ts';
import type { ActiveRoute } from './Header.tsx';

interface FooterProps {
  onSelectCategory: (cat: ProductCategory) => void;
  onNavigate: (route: ActiveRoute, sectionId?: string) => void;
  onOpenSizingGuide: () => void;
}

export function Footer({ onSelectCategory, onNavigate, onOpenSizingGuide }: FooterProps) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <footer className="bg-neutral-100 border-t border-neutral-200 text-neutral-800 mt-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-neutral-200">
          {/* Col 1: About */}
          <div className="space-y-2.5">
            <p className="font-display text-xl font-semibold text-neutral-900">Mercer &amp; Reed</p>
            <p className="text-xs text-neutral-600 leading-relaxed max-w-xs">
              Handcrafted 18k gold vermeil cuffs, 925 sterling silver curb chains, natural gemstone strands, and braided calfskin bracelets.
            </p>
            <p className="text-xs text-neutral-500">
              142 Mercer St, New York, NY 10012
            </p>
          </div>

          {/* Col 2: Shop Categories */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-3.5">
              Shop
            </h3>
            <ul className="space-y-2 text-xs text-neutral-600">
              {(['All Pieces', 'Gold Vermeil', 'Sterling Silver', 'Beaded & Stone', 'Leather & Sets'] as ProductCategory[]).map(
                (cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat)}
                      className="hover:text-neutral-900 hover:underline transition-colors"
                    >
                      {cat}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Col 3: Customer Service */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-3.5">
              Customer Service
            </h3>
            <ul className="space-y-2 text-xs text-neutral-600">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('track-order')}
                  className="hover:text-neutral-900 hover:underline transition-colors"
                >
                  Track Your Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSizingGuide}
                  className="hover:text-neutral-900 hover:underline transition-colors"
                >
                  Bracelet Size Guide
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('journal', 'journal-section')}
                  className="hover:text-neutral-900 hover:underline transition-colors"
                >
                  Care &amp; Sizing Articles
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('checkout')}
                  className="hover:text-neutral-900 hover:underline transition-colors"
                >
                  Checkout &amp; Payment Info
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Newsletter & Payment Methods */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
              Newsletter
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Sign up for restock alerts and seasonal releases.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 text-xs text-neutral-900 bg-white border border-neutral-300 px-3 py-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>Subscribed. Use SAVE10 for 10% off your first order.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Your email"
                  aria-label="Email address for newsletter"
                  className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-neutral-300 text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-neutral-600">
              <span className="inline-flex items-center gap-1 border border-neutral-300 bg-white px-2 py-1">
                <Lock className="w-3 h-3" /> SSL
              </span>
              <span className="border border-neutral-300 bg-white px-2 py-1">VISA</span>
              <span className="border border-neutral-300 bg-white px-2 py-1">MASTERCARD</span>
              <span className="border border-neutral-300 bg-white px-2 py-1">APPLE PAY</span>
              <span className="border border-neutral-300 bg-white px-2 py-1">COD</span>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} Mercer &amp; Reed. All rights reserved.</p>
          <p>Free Shipping $150+ · 30-Day Returns &amp; Exchanges</p>
        </div>
      </div>
    </footer>
  );
}
