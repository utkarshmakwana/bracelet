import { ArrowLeft, Banknote, CreditCard, Lock, ShieldCheck, Smartphone, Tag } from 'lucide-react';
import { useState } from 'react';
import type {
  BraceletProduct,
  CartItem,
  CheckoutFormData,
  CouponValidationResult,
  OrderRecord,
  PaymentMethod,
  ShippingMethod,
} from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface CheckoutViewProps {
  items: CartItem[];
  appliedCoupon: CouponValidationResult | null;
  onApplyCoupon: (coupon: CouponValidationResult | null) => void;
  onBackToShop: () => void;
  onOrderSuccess: (order: OrderRecord, updatedProducts: BraceletProduct[]) => void;
}

function detectCardBrand(digits: string): string {
  if (digits.startsWith('4')) return 'Visa';
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'American Express';
  return 'Card';
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export function CheckoutView({
  items,
  appliedCoupon,
  onApplyCoupon,
  onBackToShop,
  onOrderSuccess,
}: CheckoutViewProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');
  const [orderNotes, setOrderNotes] = useState('');
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');

  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [walletAuthorized, setWalletAuthorized] = useState(false);

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);

  const [acceptTerms, setAcceptTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = appliedCoupon?.valid ? appliedCoupon.discountAmount : 0;
  const freeShippingStandard = subtotal >= 150 || Boolean(appliedCoupon?.freeShipping);
  const shippingCost = shippingMethod === 'express' ? 24 : freeShippingStandard ? 0 : 12;
  const taxableBase = Math.max(0, subtotal - discountAmount);
  const taxAmount = Number((taxableBase * 0.08).toFixed(2));
  const total = Number((taxableBase + shippingCost + taxAmount).toFixed(2));

  const cardDigits = cardNumber.replace(/\D/g, '');
  const cardBrand = detectCardBrand(cardDigits);

  const handleCouponApply = async () => {
    setCouponError(null);
    if (!couponInput.trim()) return;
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
      setCouponError('Unable to validate coupon code.');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (items.length === 0) {
      setFormError('Your cart is empty.');
      return;
    }
    if (!fullName.trim() || !email.trim() || !phone.trim() || !addressLine1.trim() || !city.trim() || !postalCode.trim()) {
      setFormError('Please fill in all required billing and shipping fields.');
      return;
    }
    if (!acceptTerms) {
      setFormError('Please agree to the store terms and return policy.');
      return;
    }

    if (paymentMethod === 'card') {
      if (cardDigits.length < 12 || cardExpiry.length < 4 || cardCvc.replace(/\D/g, '').length < 3) {
        setFormError('Please enter valid card details (card number, MM/YY expiry, and 3-digit CVC).');
        return;
      }
    }

    if (paymentMethod === 'express_wallet' && !walletAuthorized) {
      setFormError('Please confirm Express Wallet authorization before placing your order.');
      return;
    }

    const payloadForm: CheckoutFormData = {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim(),
      city: city.trim(),
      region: region.trim(),
      postalCode: postalCode.trim(),
      country,
      orderNotes: orderNotes.trim(),
      shippingMethod,
      paymentMethod,
      cardLast4: paymentMethod === 'card' ? cardDigits.slice(-4) : undefined,
      cardBrand: paymentMethod === 'card' ? cardBrand : undefined,
    };

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          form: payloadForm,
          couponCode: appliedCoupon?.valid ? appliedCoupon.code : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not process order.');
      }
      onOrderSuccess(data.order, data.products);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Checkout failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <section className="max-w-[960px] mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-neutral-900">Your cart is empty</h1>
        <p className="text-sm text-neutral-600 mt-2">
          Add a bracelet to your cart before checking out.
        </p>
        <button
          type="button"
          onClick={onBackToShop}
          className="mt-6 px-6 py-3 bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800"
        >
          Return to shop
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-neutral-200">
        <div>
          <button
            type="button"
            onClick={onBackToShop}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700 hover:text-neutral-900 hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to shop</span>
          </button>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-900">
            Checkout
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs text-neutral-600 bg-neutral-100 px-3.5 py-2 border border-neutral-200">
          <Lock className="w-3.5 h-3.5 text-neutral-800" />
          <span>Encrypted SSL Checkout</span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Left: WooCommerce Billing & Shipping Details */}
        <div className="lg:col-span-7 space-y-8">
          <div className="border border-neutral-200 bg-white p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-neutral-900 pb-3 border-b border-neutral-200">
              Billing &amp; Shipping Details
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="chk-name" className="block text-xs font-medium text-neutral-800 mb-1.5">
                  Full name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rachel Meyer"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div>
                <label htmlFor="chk-email" className="block text-xs font-medium text-neutral-800 mb-1.5">
                  Email address *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rachel@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div>
                <label htmlFor="chk-phone" className="block text-xs font-medium text-neutral-800 mb-1.5">
                  Phone *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (415) 555-0184"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-addr1" className="block text-xs font-medium text-neutral-800 mb-1.5">
                  Street address *
                </label>
                <input
                  id="chk-addr1"
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="742 Sutter Street"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-addr2" className="block text-xs font-medium text-neutral-800 mb-1.5">
                  Apartment, suite, unit, etc. (optional)
                </label>
                <input
                  id="chk-addr2"
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="Apt 4B"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div>
                <label htmlFor="chk-city" className="block text-xs font-medium text-neutral-800 mb-1.5">
                  Town / City *
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="San Francisco"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div>
                <label htmlFor="chk-region" className="block text-xs font-medium text-neutral-800 mb-1.5">
                  State / County
                </label>
                <input
                  id="chk-region"
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="CA"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div>
                <label htmlFor="chk-zip" className="block text-xs font-medium text-neutral-800 mb-1.5">
                  ZIP / Postal code *
                </label>
                <input
                  id="chk-zip"
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="94109"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div>
                <label htmlFor="chk-country" className="block text-xs font-medium text-neutral-800 mb-1.5">
                  Country / Region *
                </label>
                <select
                  id="chk-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                >
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Canada">Canada</option>
                  <option value="Italy">Italy</option>
                  <option value="France">France</option>
                  <option value="Germany">Germany</option>
                  <option value="Australia">Australia</option>
                  <option value="India">India</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-notes" className="block text-xs font-medium text-neutral-800 mb-1.5">
                  Order notes (optional)
                </label>
                <textarea
                  id="chk-notes"
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Notes about your order, e.g. gift message or delivery instructions."
                  className="w-full px-3.5 py-2 text-sm bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                />
              </div>
            </div>
          </div>

          <div className="border border-neutral-200 bg-white p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-neutral-900 pb-3 border-b border-neutral-200">
              Shipping Method
            </h2>
            <div className="space-y-3">
              <label
                className={`flex items-center justify-between gap-4 p-4 border cursor-pointer transition-colors ${
                  shippingMethod === 'standard'
                    ? 'border-neutral-900 bg-neutral-50'
                    : 'border-neutral-200 hover:border-neutral-400'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="shipping"
                    checked={shippingMethod === 'standard'}
                    onChange={() => setShippingMethod('standard')}
                    className="mt-1 accent-neutral-900"
                  />
                  <div>
                    <p className="text-sm font-medium text-neutral-900">Standard Insured Shipping (3–5 Business Days)</p>
                    <p className="text-xs text-neutral-500">Free on orders over $150 · Tracking included</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-neutral-900 tabular-nums">
                  {freeShippingStandard ? 'Free' : '$12.00'}
                </span>
              </label>

              <label
                className={`flex items-center justify-between gap-4 p-4 border cursor-pointer transition-colors ${
                  shippingMethod === 'express'
                    ? 'border-neutral-900 bg-neutral-50'
                    : 'border-neutral-200 hover:border-neutral-400'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="shipping"
                    checked={shippingMethod === 'express'}
                    onChange={() => setShippingMethod('express')}
                    className="mt-1 accent-neutral-900"
                  />
                  <div>
                    <p className="text-sm font-medium text-neutral-900">Express Courier (1–2 Business Days)</p>
                    <p className="text-xs text-neutral-500">Priority air dispatch</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-neutral-900 tabular-nums">$24.00</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Your Order */}
        <div className="lg:col-span-5 bg-neutral-50 border border-neutral-200 p-6 sm:p-8 space-y-6 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl font-semibold text-neutral-900 pb-3 border-b border-neutral-200">
            Your order
          </h2>

          <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 overflow-hidden bg-white border border-neutral-200 shrink-0">
                    <ResilientImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-neutral-900 truncate">
                      {item.name} × {item.quantity}
                    </p>
                    <p className="text-xs text-neutral-500 truncate">
                      {item.size} · {item.finish}
                    </p>
                  </div>
                </div>
                <span className="font-medium text-neutral-900 tabular-nums shrink-0">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {!appliedCoupon?.valid ? (
            <div className="pt-3 border-t border-neutral-200 space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (SAVE10)"
                    className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleCouponApply}
                  className="px-3.5 py-2 bg-white hover:bg-neutral-100 text-xs font-medium text-neutral-900 border border-neutral-300"
                >
                  Apply
                </button>
              </div>
              {couponError && <p className="text-xs text-red-700">{couponError}</p>}
            </div>
          ) : (
            <div className="flex items-center justify-between bg-white border border-neutral-200 px-3 py-2 text-xs">
              <span className="text-neutral-900 font-medium">
                Coupon <span className="font-mono">{appliedCoupon.code}</span> applied
              </span>
              <button
                type="button"
                onClick={() => onApplyCoupon(null)}
                className="text-neutral-500 underline"
              >
                Remove
              </button>
            </div>
          )}

          <div className="pt-3 border-t border-neutral-200 space-y-2 text-sm tabular-nums">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-neutral-900">
                <span>Coupon discount</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-600">
              <span>Shipping</span>
              <span>{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Estimated tax (8%)</span>
              <span>${taxAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold text-neutral-900 pt-3 border-t border-neutral-300">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-200 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
              Payment Method
            </h3>

            <div
              className={`border p-4 bg-white transition-colors ${
                paymentMethod === 'card' ? 'border-neutral-900' : 'border-neutral-200'
              }`}
            >
              <label className="flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-2.5 text-sm font-medium text-neutral-900">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="accent-neutral-900"
                  />
                  <CreditCard className="w-4 h-4 text-neutral-800" />
                  <span>Credit / Debit Card</span>
                </span>
                <span className="text-[11px] font-mono text-neutral-500">
                  {cardDigits.length >= 2 ? cardBrand : 'VISA · MC · AMEX'}
                </span>
              </label>

              {paymentMethod === 'card' && (
                <div className="mt-4 space-y-3">
                  <div>
                    <label htmlFor="card-num" className="block text-[11px] font-medium text-neutral-600 mb-1">
                      Card number
                    </label>
                    <input
                      id="card-num"
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="4242 4242 4242 4242"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="card-exp" className="block text-[11px] font-medium text-neutral-600 mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="card-exp"
                        type="text"
                        inputMode="numeric"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        placeholder="08/29"
                        className="w-full px-3 py-2 text-sm font-mono bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                      />
                    </div>
                    <div>
                      <label htmlFor="card-cvc" className="block text-[11px] font-medium text-neutral-600 mb-1">
                        CVC
                      </label>
                      <input
                        id="card-cvc"
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="842"
                        className="w-full px-3 py-2 text-sm font-mono bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div
              className={`border p-4 bg-white transition-colors ${
                paymentMethod === 'express_wallet' ? 'border-neutral-900' : 'border-neutral-200'
              }`}
            >
              <label className="flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-2.5 text-sm font-medium text-neutral-900">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'express_wallet'}
                    onChange={() => setPaymentMethod('express_wallet')}
                    className="accent-neutral-900"
                  />
                  <Smartphone className="w-4 h-4 text-neutral-800" />
                  <span>Apple Pay / Google Pay</span>
                </span>
              </label>

              {paymentMethod === 'express_wallet' && (
                <div className="mt-3 flex items-center justify-between gap-3 bg-neutral-50 p-3 border border-neutral-200">
                  <span className="text-xs text-neutral-600">
                    {walletAuthorized
                      ? 'Wallet confirmed for $' + total.toFixed(2)
                      : 'Authorize wallet payment before placing order.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setWalletAuthorized(true)}
                    className="px-3 py-1.5 text-xs font-medium whitespace-nowrap bg-neutral-900 hover:bg-neutral-800 text-white"
                  >
                    {walletAuthorized ? 'Confirmed ✓' : 'Authorize'}
                  </button>
                </div>
              )}
            </div>

            <div
              className={`border p-4 bg-white transition-colors ${
                paymentMethod === 'cod' ? 'border-neutral-900' : 'border-neutral-200'
              }`}
            >
              <label className="flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-2.5 text-sm font-medium text-neutral-900">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="accent-neutral-900"
                  />
                  <Banknote className="w-4 h-4 text-neutral-800" />
                  <span>Cash on delivery</span>
                </span>
              </label>

              {paymentMethod === 'cod' && (
                <p className="mt-2.5 text-xs text-neutral-600 leading-relaxed">
                  Pay <strong className="text-neutral-900 tabular-nums">${total.toFixed(2)}</strong> upon delivery. Free shipping applies on orders over $150.
                </p>
              )}
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-neutral-600 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 accent-neutral-900"
            />
            <span>
              I have read and agree to the store terms, shipping policy, and 30-day return policy.
            </span>
          </label>

          {formError && (
            <div role="alert" className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">
              {formError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] px-6 py-3.5 bg-neutral-900 hover:bg-neutral-800 disabled:opacity-60 text-white text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 tabular-nums"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{submitting ? 'Processing...' : `Place order — $${total.toFixed(2)}`}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
