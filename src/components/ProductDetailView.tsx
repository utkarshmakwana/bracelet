import { ArrowLeft, Check, Heart, Lock, Minus, Plus, RotateCcw, Ruler, ShieldCheck, Star, Truck } from 'lucide-react';
import { useState } from 'react';
import type { BraceletProduct } from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ProductDetailViewProps {
  product: BraceletProduct;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onBackToShop: () => void;
  onAddToBag: (product: BraceletProduct, size: string, finish: string, quantity: number) => void;
  onOpenSizingGuide: () => void;
  onProductUpdated: (updated: BraceletProduct) => void;
}

export function ProductDetailView({
  product,
  isWishlisted,
  onToggleWishlist,
  onBackToShop,
  onAddToBag,
  onOpenSizingGuide,
  onProductUpdated,
}: ProductDetailViewProps) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[1] ?? product.sizes[0]);
  const [selectedFinish, setSelectedFinish] = useState(product.finishes[0]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'reviews'>('description');
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Review submission state
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewLocation, setReviewLocation] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const handleAdd = () => {
    if (product.stock <= 0) return;
    onAddToBag(product, selectedSize, selectedFinish, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(false);

    if (!reviewAuthor.trim() || reviewComment.trim().length < 6) {
      setReviewError('Please enter your name and at least a short review.');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: reviewAuthor.trim(),
          location: reviewLocation.trim() || 'Verified Buyer',
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit review.');
      }
      onProductUpdated(data.product);
      setReviewAuthor('');
      setReviewLocation('');
      setReviewRating(5);
      setReviewComment('');
      setReviewSuccess(true);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to save review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* WooCommerce Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 mb-8">
        <button
          type="button"
          onClick={onBackToShop}
          className="inline-flex items-center gap-1.5 text-neutral-900 font-medium hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Shop</span>
        </button>
        <span aria-hidden="true">/</span>
        <span>{product.category}</span>
        <span aria-hidden="true">/</span>
        <span className="text-neutral-900 font-medium">{product.name}</span>
      </nav>

      {/* Main 2-column WooCommerce Single Product */}
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Studio Product Photo */}
        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <div className="aspect-[4/3] bg-neutral-100 border border-neutral-200 overflow-hidden">
            <ResilientImage
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right Purchase Summary */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-wider text-neutral-500 mb-1.5">
              {product.category}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-900 leading-tight text-balance">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-baseline gap-2.5 tabular-nums">
                <span className="text-2xl font-semibold text-neutral-900">
                  ${product.price.toFixed(2)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-sm text-neutral-400 line-through">
                    ${product.compareAtPrice.toFixed(2)}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('reviews');
                  document.getElementById('pdp-tabs')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-600 hover:text-neutral-900 tabular-nums"
              >
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span className="font-medium text-neutral-900">{product.rating.toFixed(1)}</span>
                <span className="underline underline-offset-2">
                  ({product.reviewCount} customer {product.reviewCount === 1 ? 'review' : 'reviews'})
                </span>
              </button>
            </div>
          </div>

          <p className="text-sm text-neutral-600 leading-relaxed">{product.shortDescription}</p>

          {/* Wrist Size Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
                Wrist Size: <span className="font-normal text-neutral-600">{selectedSize}</span>
              </span>
              <button
                type="button"
                onClick={onOpenSizingGuide}
                className="inline-flex items-center gap-1 text-xs text-neutral-900 underline underline-offset-2 font-medium"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Size guide</span>
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-h-[40px] px-2.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap ${
                    selectedSize === size
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-300 bg-white text-neutral-800 hover:border-neutral-900'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Metal / Finish Selector */}
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2">
              Finish: <span className="font-normal text-neutral-600">{selectedFinish}</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {product.finishes.map((finish) => (
                <button
                  key={finish}
                  type="button"
                  onClick={() => setSelectedFinish(finish)}
                  className={`min-h-[40px] px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap ${
                    selectedFinish === finish
                      ? 'border-neutral-900 bg-neutral-100 text-neutral-900 font-semibold'
                      : 'border-neutral-300 bg-white text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {finish}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-neutral-600 tabular-nums">
            {product.stock > 0 ? (
              <span>
                In stock ({product.stock} available)
              </span>
            ) : (
              <span className="text-red-700 font-medium">Out of stock</span>
            )}
          </div>

          {/* Quantity + Add to cart */}
          <div className="space-y-3 pt-1">
            <div className="flex items-stretch gap-3">
              <div className="flex items-center border border-neutral-300 bg-white">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-11 flex items-center justify-center text-neutral-800 hover:bg-neutral-100"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="w-10 h-11 flex items-center justify-center text-neutral-800 hover:bg-neutral-100"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleAdd}
                className="flex-1 min-h-[44px] px-6 py-3 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-500 text-white text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 tabular-nums"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to cart</span>
                  </>
                ) : (
                  <span>Add to cart — ${(product.price * quantity).toFixed(2)}</span>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              className="w-full min-h-[40px] px-4 py-2 border border-neutral-300 text-xs font-medium text-neutral-800 hover:bg-neutral-50 transition-colors inline-flex items-center justify-center gap-2"
            >
              <Heart
                className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-neutral-900 text-neutral-900' : 'text-neutral-500'}`}
              />
              <span>{isWishlisted ? 'Saved to wishlist' : 'Add to wishlist'}</span>
            </button>
          </div>

          <div className="pt-4 border-t border-neutral-200 text-xs text-neutral-500 flex flex-wrap gap-x-5 gap-y-1">
            <span className="font-mono">SKU: {product.sku}</span>
            <span>Category: {product.category}</span>
          </div>

          <div className="pt-4 border-t border-neutral-200 space-y-2 text-xs text-neutral-600">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-neutral-800 shrink-0" />
              <span>Secure checkout: Card, Express Wallet, or Cash on Delivery</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-neutral-800 shrink-0" />
              <span>Free insured shipping on orders over $150</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 text-neutral-800 shrink-0" />
              <span>30-day complimentary size exchange</span>
            </div>
          </div>
        </div>
      </div>

      {/* WooCommerce Product Tabs */}
      <div id="pdp-tabs" className="mt-14 pt-8 border-t border-neutral-200">
        <div className="flex flex-wrap gap-6 border-b border-neutral-200 mb-8" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'description'}
            onClick={() => setActiveTab('description')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'description'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Description
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'specs'}
            onClick={() => setActiveTab('specs')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'specs'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Additional information
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reviews'}
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors tabular-nums ${
              activeTab === 'reviews'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Reviews ({product.reviewCount})
          </button>
        </div>

        {activeTab === 'description' && (
          <div className="max-w-3xl space-y-4 text-sm sm:text-base text-neutral-700 leading-relaxed">
            <p>{product.fullDescription}</p>
            <p>
              Ships in a linen travel pouch inside a gift-ready box with care instructions included.
            </p>
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="max-w-2xl border border-neutral-200 overflow-hidden">
            <table className="w-full text-sm text-left">
              <tbody className="divide-y divide-neutral-200">
                <tr>
                  <th className="py-3 px-4 font-medium text-neutral-900 bg-neutral-50 w-44">Band width</th>
                  <td className="py-3 px-4 text-neutral-600 tabular-nums">{product.specs.bandWidth}</td>
                </tr>
                <tr>
                  <th className="py-3 px-4 font-medium text-neutral-900 bg-neutral-50">Weight</th>
                  <td className="py-3 px-4 text-neutral-600 tabular-nums">{product.specs.weight}</td>
                </tr>
                <tr>
                  <th className="py-3 px-4 font-medium text-neutral-900 bg-neutral-50">Clasp type</th>
                  <td className="py-3 px-4 text-neutral-600">{product.specs.claspType}</td>
                </tr>
                <tr>
                  <th className="py-3 px-4 font-medium text-neutral-900 bg-neutral-50">Materials</th>
                  <td className="py-3 px-4 text-neutral-600">{product.specs.materialGrade}</td>
                </tr>
                <tr>
                  <th className="py-3 px-4 font-medium text-neutral-900 bg-neutral-50">Origin</th>
                  <td className="py-3 px-4 text-neutral-600">{product.specs.workshopOrigin}</td>
                </tr>
                <tr>
                  <th className="py-3 px-4 font-medium text-neutral-900 bg-neutral-50">Care</th>
                  <td className="py-3 px-4 text-neutral-600">{product.specs.careNote}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-4">
              {product.reviews.map((rev) => (
                <article key={rev.id} className="border border-neutral-200 p-5 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-neutral-900">{rev.author}</span>
                      <span aria-hidden="true" className="text-neutral-400">·</span>
                      <span className="text-xs text-neutral-500">{rev.location}</span>
                      {rev.verifiedPurchase && (
                        <>
                          <span aria-hidden="true" className="text-neutral-400">·</span>
                          <span className="inline-flex items-center gap-1 text-xs text-neutral-700 font-medium">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Verified owner
                          </span>
                        </>
                      )}
                    </div>
                    <span className="text-xs text-neutral-500">{rev.date}</span>
                  </div>
                  <div className="flex items-center gap-0.5 mb-2" aria-label={`Rated ${rev.rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= rev.rating ? 'fill-amber-500 text-amber-500' : 'text-neutral-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">{rev.comment}</p>
                </article>
              ))}
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 border border-neutral-200 bg-neutral-50 p-6 space-y-4 h-fit"
            >
              <h3 className="font-display text-2xl font-semibold text-neutral-900">
                Add a review
              </h3>
              <div>
                <label className="block text-xs font-medium text-neutral-800 mb-1.5">Your rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewRating(num)}
                      aria-label={`Set rating to ${num} stars`}
                      className="p-1.5 hover:bg-neutral-200/70"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          num <= reviewRating ? 'fill-amber-500 text-amber-500' : 'text-neutral-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rev-author" className="block text-xs font-medium text-neutral-800 mb-1">
                    Name *
                  </label>
                  <input
                    id="rev-author"
                    type="text"
                    required
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="w-full px-3 py-2 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                  />
                </div>
                <div>
                  <label htmlFor="rev-loc" className="block text-xs font-medium text-neutral-800 mb-1">
                    City (Optional)
                  </label>
                  <input
                    id="rev-loc"
                    type="text"
                    value={reviewLocation}
                    onChange={(e) => setReviewLocation(e.target.value)}
                    placeholder="e.g. Denver, CO"
                    className="w-full px-3 py-2 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rev-comment" className="block text-xs font-medium text-neutral-800 mb-1">
                  Your review *
                </label>
                <textarea
                  id="rev-comment"
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="How does the sizing, weight, and clasp feel?"
                  className="w-full px-3 py-2 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>

              {reviewError && <p className="text-xs text-red-700">{reviewError}</p>}
              {reviewSuccess && (
                <p className="text-xs text-neutral-900 font-medium">
                  Thanks — your review has been posted.
                </p>
              )}

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full min-h-[40px] px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 disabled:opacity-60 text-white text-xs font-medium transition-colors"
              >
                {submittingReview ? 'Submitting...' : 'Submit review'}
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
