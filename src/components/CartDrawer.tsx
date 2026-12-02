import { Lock, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { CartItem, CouponValidationResult } from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  appliedCoupon: CouponValidationResult | null;
  onClose: () => void;
  onUpdateQuantity: (itemKey: string, delta: number) => void;
  onRemoveItem: (itemKey: string) => void;
  onApplyCoupon: (coupon: CouponValidationResult | null) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  appliedCoupon,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onApplyCoupon,
  onProceedToCheckout,
}: CartDrawerProps) {
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeShippingThreshold = 150;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPct = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  const discountAmount = appliedCoupon?.valid ? appliedCoupon.discountAmount : 0;
  const estimatedSubtotalAfterDiscount = Math.max(0, subtotal - discountAmount);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    if (!couponInput.trim()) return;

    setCheckingCoupon(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      const data: CouponValidationResult = await res.json();
      if (!data.valid) {
        setCouponError(data.message || 'Invalid coupon code.');
      } else {
        onApplyCoupon(data);
        setCouponInput('');
      }
    } catch {
      setCouponError('Unable to validate coupon right now.');
    } finally {
      setCheckingCoupon(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Cart">
      <div
        className="fixed inset-0 bg-black/45 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col border-l border-neutral-200 shadow-2xl">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-neutral-900" />
            <h2 className="font-display text-2xl font-semibold text-neutral-900">
              Cart ({items.reduce((sum, i) => sum + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="p-2 text-neutral-500 hover:text-neutral-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="px-6 py-3 bg-neutral-50 border-b border-neutral-200">
            <p className="text-xs text-neutral-700 mb-1.5 tabular-nums">
              {remainingForFreeShipping === 0 || appliedCoupon?.freeShipping ? (
                <span className="font-medium text-neutral-900">
                  Your order qualifies for free insured shipping.
                </span>
              ) : (
                <span>
                  Add <strong>${remainingForFreeShipping.toFixed(2)}</strong> more for free insured shipping.
                </span>
              )}
            </p>
            <div className="w-full h-1.5 bg-neutral-200 overflow-hidden">
              <div
                className="h-full bg-neutral-900 transition-all duration-300"
                style={{ width: `${appliedCoupon?.freeShipping ? 100 : progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-neutral-400 mb-3 stroke-[1.25]" />
              <p className="font-display text-2xl font-semibold text-neutral-900">Your cart is empty</p>
              <p className="text-sm text-neutral-500 mt-1 max-w-xs">
                Browse cuffs, sterling chains, natural stone strands, and leather bracelets.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-5 py-2.5 bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800 transition-colors"
              >
                Continue shopping
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 pb-5 border-b border-neutral-200 last:border-b-0"
              >
                <div className="w-20 h-20 bg-neutral-100 overflow-hidden shrink-0 border border-neutral-200">
                  <ResilientImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-neutral-900 leading-snug truncate">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.key)}
                      aria-label={`Remove ${item.name}`}
                      className="text-neutral-400 hover:text-red-700 p-1 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-neutral-500 mt-0.5">
                    {item.size} · {item.finish}
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-neutral-300 bg-white">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => onUpdateQuantity(item.key, -1)}
                        className="w-7 h-7 flex items-center justify-center text-neutral-800 hover:bg-neutral-100"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => onUpdateQuantity(item.key, 1)}
                        className="w-7 h-7 flex items-center justify-center text-neutral-800 hover:bg-neutral-100"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-neutral-900 tabular-nums">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-neutral-200 bg-neutral-50 p-6 space-y-4">
            {!appliedCoupon?.valid ? (
              <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (e.g. SAVE10)"
                      className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={checkingCoupon}
                    className="px-4 py-2 bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-medium border border-neutral-300 transition-colors whitespace-nowrap"
                  >
                    {checkingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
                {couponError && <p className="text-xs text-red-700">{couponError}</p>}
              </form>
            ) : (
              <div className="flex items-center justify-between bg-white border border-neutral-200 px-3 py-2 text-xs">
                <span className="text-neutral-900 font-medium">
                  Coupon <span className="font-mono">{appliedCoupon.code}</span> ({appliedCoupon.description})
                </span>
                <button
                  type="button"
                  onClick={() => onApplyCoupon(null)}
                  className="text-neutral-500 hover:text-neutral-900 underline ml-2"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-neutral-900">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-neutral-900 pt-2 border-t border-neutral-200">
                <span>Estimated Total</span>
                <span>${estimatedSubtotalAfterDiscount.toFixed(2)}</span>
              </div>
              <p className="text-[11px] text-neutral-500">
                Shipping and tax calculated at checkout.
              </p>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full min-h-[44px] px-5 py-3 bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-medium transition-colors inline-flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>Proceed to checkout</span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
