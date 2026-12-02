import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

export type ActiveRoute = 'home' | 'shop' | 'product' | 'checkout' | 'track-order' | 'journal';

interface HeaderProps {
  cartCount: number;
  cartSubtotal: number;
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute, sectionId?: string) => void;
  onOpenCart: () => void;
  onOpenSizingGuide: () => void;
}

export function Header({
  cartCount,
  cartSubtotal,
  activeRoute,
  onNavigate,
  onOpenCart,
  onOpenSizingGuide,
}: HeaderProps) {
  const [showNotice, setShowNotice] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (route: ActiveRoute, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <div className="sticky top-0 z-40">
      {showNotice && (
        <div className="bg-neutral-900 text-white h-8 px-4 flex items-center justify-center relative text-xs">
          <p className="truncate pr-6">
            Free insured shipping on orders over $150 · Code{' '}
            <span className="font-mono font-medium">SAVE10</span> for 10% off
          </p>
          <button
            type="button"
            onClick={() => setShowNotice(false)}
            aria-label="Dismiss store notice"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/75 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="font-display text-2xl font-semibold tracking-tight text-neutral-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900"
          >
            Mercer &amp; Reed
          </button>

          {/* Zone 2: Clean single-line WordPress menu links */}
          <nav
            aria-label="Primary menu"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-600"
          >
            <button
              type="button"
              onClick={() => handleLinkClick('shop', 'catalog')}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 ${
                activeRoute === 'shop'
                  ? 'border-neutral-900 text-neutral-900'
                  : 'border-transparent hover:text-neutral-900 hover:border-neutral-300'
              }`}
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'catalog')}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:text-neutral-900 hover:border-neutral-300 transition-colors duration-150"
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSizingGuide();
              }}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:text-neutral-900 hover:border-neutral-300 transition-colors duration-150"
            >
              Size Guide
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('journal', 'journal-section')}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 ${
                activeRoute === 'journal'
                  ? 'border-neutral-900 text-neutral-900'
                  : 'border-transparent hover:text-neutral-900 hover:border-neutral-300'
              }`}
            >
              Care &amp; Sizing
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('track-order')}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 ${
                activeRoute === 'track-order'
                  ? 'border-neutral-900 text-neutral-900'
                  : 'border-transparent hover:text-neutral-900 hover:border-neutral-300'
              }`}
            >
              Track Order
            </button>
          </nav>

          {/* Zone 3: WooCommerce Header Cart */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium px-4 py-2.5 rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">
                Cart ({cartCount}) · ${cartSubtotal.toFixed(0)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2.5 text-neutral-900 border border-neutral-300 rounded-sm min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-200 bg-white px-4 py-4 space-y-1">
            <button
              type="button"
              onClick={() => handleLinkClick('shop', 'catalog')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-neutral-900 hover:bg-neutral-100 rounded-sm"
            >
              Shop Bracelets
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'catalog')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-neutral-900 hover:bg-neutral-100 rounded-sm"
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSizingGuide();
              }}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-neutral-900 hover:bg-neutral-100 rounded-sm"
            >
              Size Guide
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('journal', 'journal-section')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-neutral-900 hover:bg-neutral-100 rounded-sm"
            >
              Care &amp; Sizing
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('track-order')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-neutral-900 hover:bg-neutral-100 rounded-sm"
            >
              Track Order
            </button>
          </div>
        )}
      </header>
    </div>
  );
}
