import { ArrowRight, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CheckoutView } from './components/CheckoutView.tsx';
import { Footer } from './components/Footer.tsx';
import { type ActiveRoute, Header } from './components/Header.tsx';
import { JournalModal } from './components/JournalModal.tsx';
import { OrderTrackingView } from './components/OrderTrackingView.tsx';
import { ProductCard } from './components/ProductCard.tsx';
import { ProductDetailView } from './components/ProductDetailView.tsx';
import { ResilientImage } from './components/ResilientImage.tsx';
import { SizingGuideModal } from './components/SizingGuideModal.tsx';
import { HERO_EDITORIAL_IMAGE, INITIAL_PRODUCTS, JOURNAL_ARTICLES } from './data/storeData.ts';
import type {
  BraceletProduct,
  CartItem,
  CouponValidationResult,
  JournalArticle,
  OrderRecord,
  ProductCategory,
} from './types.ts';

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'rating-desc';

const CATEGORIES: ProductCategory[] = [
  'All Pieces',
  'Gold Vermeil',
  'Sterling Silver',
  'Beaded & Stone',
  'Leather & Sets',
];

const SIZE_FILTERS = ['All Sizes', 'S (15cm)', 'M (17cm)', 'L (19cm)', 'XL (21cm)'];

export default function App() {
  const [products, setProducts] = useState<BraceletProduct[]>(INITIAL_PRODUCTS);
  const [articles, setArticles] = useState<JournalArticle[]>(JOURNAL_ARTICLES);
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // WooCommerce Shop filter state
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All Pieces');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [sizeFilter, setSizeFilter] = useState<string>('All Sizes');
  const [wishlistOnly, setWishlistOnly] = useState(false);

  // Cart & Coupon state
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('mr_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidationResult | null>(null);

  // Wishlist & Order tracking state
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('mr_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [recentOrderNumbers, setRecentOrderNumbers] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('mr_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  // Modals
  const [sizingModalOpen, setSizingModalOpen] = useState(false);
  const [activeArticle, setActiveArticle] = useState<JournalArticle | null>(null);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.products && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      })
      .catch(() => {});

    fetch('/api/journal')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.articles && Array.isArray(data.articles)) {
          setArticles(data.articles);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('mr_cart', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('mr_wishlist', JSON.stringify(wishlistIds));
    } catch {}
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem('mr_orders', JSON.stringify(recentOrderNumbers));
    } catch {}
  }, [recentOrderNumbers]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? null,
    [products, selectedProductId]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<ProductCategory, number> = {
      'All Pieces': products.length,
      'Gold Vermeil': 0,
      'Sterling Silver': 0,
      'Beaded & Stone': 0,
      'Leather & Sets': 0,
    };
    for (const p of products) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'All Pieces' && p.category !== selectedCategory) return false;
      if (p.price > maxPrice) return false;
      if (sizeFilter !== 'All Sizes' && !p.sizes.includes(sizeFilter)) return false;
      if (wishlistOnly && !wishlistIds.includes(p.id)) return false;
      if (query) {
        const hay = `${p.name} ${p.category} ${p.materialSummary} ${p.shortDescription} ${p.sku}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating-desc') sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [products, selectedCategory, maxPrice, sizeFilter, wishlistOnly, wishlistIds, searchQuery, sortBy]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const handleNavigate = (route: ActiveRoute, sectionId?: string) => {
    setActiveRoute(route);
    if (route !== 'product') {
      setSelectedProductId(null);
    }

    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectProduct = (product: BraceletProduct) => {
    setSelectedProductId(product.id);
    setActiveRoute('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToBag = (
    product: BraceletProduct,
    size = product.sizes[1] ?? product.sizes[0],
    finish = product.finishes[0],
    quantity = 1
  ) => {
    const key = `${product.id}|${size}|${finish}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(product.stock || 10, item.quantity + quantity) }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          sku: product.sku,
          name: product.name,
          category: product.category,
          image: product.image,
          price: product.price,
          size,
          finish,
          quantity,
        },
      ];
    });
  };

  const handleUpdateCartQuantity = (itemKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === itemKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (itemKey: string) => {
    setCart((prev) => prev.filter((item) => item.key !== itemKey));
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleProductUpdated = (updated: BraceletProduct) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleOrderSuccess = (order: OrderRecord, updatedProducts: BraceletProduct[]) => {
    setProducts(updatedProducts);
    setConfirmedOrder(order);
    setRecentOrderNumbers((prev) => [order.orderNumber, ...prev.filter((n) => n !== order.orderNumber)]);
    setCart([]);
    setAppliedCoupon(null);
    setActiveRoute('track-order');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSelectedCategory('All Pieces');
    setSearchQuery('');
    setSortBy('default');
    setMaxPrice(500);
    setSizeFilter('All Sizes');
    setWishlistOnly(false);
  };

  const isStorefrontView = activeRoute === 'home' || activeRoute === 'shop' || activeRoute === 'journal';

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900">
      <Header
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenSizingGuide={() => setSizingModalOpen(true)}
      />

      <main className="flex-1">
        {isStorefrontView && (
          <>
            {/* Classic Full-Width WordPress Storefront Hero Banner */}
            {activeRoute !== 'shop' && (
              <section className="relative w-full h-[380px] sm:h-[440px] lg:h-[480px] bg-neutral-900 overflow-hidden">
                <ResilientImage
                  src={HERO_EDITORIAL_IMAGE}
                  alt="Handcrafted 18k gold cuff, 925 sterling curb chain, and braided leather bracelet"
                  className="w-full h-full object-cover object-center"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/15"
                  aria-hidden="true"
                />
                <div className="absolute inset-0 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
                  <div className="max-w-lg text-white space-y-4">
                    <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight text-balance">
                      Handcrafted Bracelets
                    </h1>
                    <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                      18k gold vermeil cuffs, solid 925 sterling silver chains, natural stone strands, and Italian leather—sized to fit your wrist.
                    </p>
                    <div className="pt-2 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="min-h-[44px] px-6 py-3 bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-semibold uppercase tracking-wider transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <span>Shop Bracelets</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSizingModalOpen(true)}
                        className="min-h-[44px] px-2 py-2 text-xs font-medium text-white/95 hover:text-white underline underline-offset-4 whitespace-nowrap"
                      >
                        Size Guide
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Classic WordPress / WooCommerce Two-Column Shop Archive */}
            <section id="catalog" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-neutral-200">
                <div>
                  <h2 className="font-display text-3xl font-semibold text-neutral-900">
                    {selectedCategory === 'All Pieces' ? 'Shop Bracelets' : selectedCategory}
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1 tabular-nums">
                    Showing {filteredProducts.length} of {products.length} results
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen((prev) => !prev)}
                    className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-neutral-300 bg-white text-neutral-900 min-h-[40px]"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters'}</span>
                  </button>

                  <select
                    aria-label="Sort products"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="px-3 py-2 text-xs bg-white border border-neutral-300 text-neutral-900 focus:outline-none focus:border-neutral-900 min-h-[40px]"
                  >
                    <option value="default">Default sorting</option>
                    <option value="price-asc">Sort by price: low to high</option>
                    <option value="price-desc">Sort by price: high to low</option>
                    <option value="rating-desc">Sort by average rating</option>
                  </select>
                </div>
              </div>

              <div className="pt-8 grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                {/* WordPress WooCommerce Sidebar */}
                <aside
                  className={`lg:col-span-3 space-y-7 ${
                    mobileFiltersOpen ? 'block' : 'hidden lg:block'
                  }`}
                >
                  {/* Search Widget */}
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-3">
                      Search
                    </h3>
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search bracelets..."
                        aria-label="Search bracelets"
                        className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900 min-h-[40px]"
                      />
                    </div>
                  </div>

                  {/* Product Categories Widget */}
                  <div className="pt-5 border-t border-neutral-200">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-3">
                      Product categories
                    </h3>
                    <ul className="space-y-2 text-sm">
                      {CATEGORIES.map((category) => {
                        const active = selectedCategory === category;
                        return (
                          <li key={category}>
                            <button
                              type="button"
                              onClick={() => setSelectedCategory(category)}
                              className={`w-full flex items-center justify-between text-left py-0.5 transition-colors ${
                                active
                                  ? 'font-semibold text-neutral-900 underline underline-offset-4'
                                  : 'text-neutral-600 hover:text-neutral-900'
                              }`}
                            >
                              <span>{category}</span>
                              <span className="text-xs text-neutral-400 tabular-nums">
                                ({categoryCounts[category]})
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Filter by Price Widget */}
                  <div className="pt-5 border-t border-neutral-200 space-y-2.5">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
                        Filter by price
                      </h3>
                      <span className="text-xs font-mono text-neutral-600 tabular-nums">
                        Up to ${maxPrice}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={500}
                      step={10}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      aria-label="Maximum price filter"
                      className="w-full accent-neutral-900"
                    />
                    <div className="flex justify-between text-[11px] font-mono text-neutral-400 tabular-nums">
                      <span>$100</span>
                      <span>$300</span>
                      <span>$500</span>
                    </div>
                  </div>

                  {/* Filter by Wrist Size Widget */}
                  <div className="pt-5 border-t border-neutral-200 space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2">
                      Wrist size
                    </h3>
                    <div className="space-y-1.5">
                      {SIZE_FILTERS.map((sz) => (
                        <label key={sz} className="flex items-center gap-2 text-xs text-neutral-600 cursor-pointer">
                          <input
                            type="radio"
                            name="size-filter"
                            checked={sizeFilter === sz}
                            onChange={() => setSizeFilter(sz)}
                            className="accent-neutral-900"
                          />
                          <span>{sz}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Wishlist & Reset */}
                  <div className="pt-5 border-t border-neutral-200 space-y-3">
                    <label className="flex items-center justify-between text-xs text-neutral-700 cursor-pointer">
                      <span>Saved wishlist ({wishlistIds.length})</span>
                      <input
                        type="checkbox"
                        checked={wishlistOnly}
                        onChange={(e) => setWishlistOnly(e.target.checked)}
                        className="accent-neutral-900"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-xs text-neutral-600 hover:text-neutral-900 underline underline-offset-4"
                    >
                      Reset all filters
                    </button>
                  </div>
                </aside>

                {/* Main 3-Column WooCommerce Product Grid */}
                <div className="lg:col-span-9">
                  {filteredProducts.length === 0 ? (
                    <div className="border border-neutral-200 p-12 text-center bg-neutral-50">
                      <p className="font-display text-2xl font-semibold text-neutral-900">
                        No products were found matching your selection.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-5 px-5 py-2.5 bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800"
                      >
                        Reset filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                      {filteredProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onSelectProduct={handleSelectProduct}
                          onQuickAdd={(p) => handleAddToBag(p)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* WordPress Care & Sizing Posts Section */}
            <section
              id="journal-section"
              className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20"
            >
              <div className="pt-12 border-t border-neutral-200">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                  <div>
                    <h2 className="font-display text-3xl font-semibold text-neutral-900">
                      Care &amp; Sizing Guides
                    </h2>
                    <p className="text-xs text-neutral-500 mt-1">
                      Practical notes on wrist sizing, 18k gold vermeil, and leather care.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSizingModalOpen(true)}
                    className="text-xs font-medium text-neutral-900 underline underline-offset-4"
                  >
                    Open Size Chart
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {articles.map((article) => (
                    <article
                      key={article.id}
                      className="border border-neutral-200 bg-white p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs text-neutral-500 mb-2">
                          <span className="font-medium text-neutral-800">{article.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{article.publishedDate}</span>
                          <span aria-hidden="true">·</span>
                          <span>{article.readTime}</span>
                        </div>
                        <h3 className="font-display text-2xl font-semibold text-neutral-900 leading-snug">
                          {article.title}
                        </h3>
                        <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
                          {article.excerpt}
                        </p>
                      </div>

                      <div className="mt-5 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs">
                        <span className="text-neutral-500">By {article.author}</span>
                        <button
                          type="button"
                          onClick={() => setActiveArticle(article)}
                          className="font-semibold text-neutral-900 hover:underline underline-offset-4"
                        >
                          Read guide →
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {activeRoute === 'product' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            onToggleWishlist={handleToggleWishlist}
            onBackToShop={() => handleNavigate('shop')}
            onAddToBag={handleAddToBag}
            onOpenSizingGuide={() => setSizingModalOpen(true)}
            onProductUpdated={handleProductUpdated}
          />
        )}

        {activeRoute === 'checkout' && (
          <CheckoutView
            items={cart}
            appliedCoupon={appliedCoupon}
            onApplyCoupon={setAppliedCoupon}
            onBackToShop={() => handleNavigate('home', 'catalog')}
            onOrderSuccess={handleOrderSuccess}
          />
        )}

        {activeRoute === 'track-order' && (
          <OrderTrackingView
            initialOrder={confirmedOrder}
            recentOrderNumbers={recentOrderNumbers}
            onBackToShop={() => handleNavigate('home', 'catalog')}
          />
        )}
      </main>

      <Footer
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          handleNavigate('shop', 'catalog');
        }}
        onNavigate={handleNavigate}
        onOpenSizingGuide={() => setSizingModalOpen(true)}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        appliedCoupon={appliedCoupon}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onApplyCoupon={setAppliedCoupon}
        onProceedToCheckout={() => {
          setCartOpen(false);
          handleNavigate('checkout');
        }}
      />

      <SizingGuideModal
        open={sizingModalOpen}
        onClose={() => setSizingModalOpen(false)}
      />

      <JournalModal
        article={activeArticle}
        onClose={() => setActiveArticle(null)}
      />
    </div>
  );
}
