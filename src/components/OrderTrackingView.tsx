import { ArrowLeft, CheckCircle2, Clock, PackageCheck, Printer, Search } from 'lucide-react';
import { useState } from 'react';
import type { OrderRecord } from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface OrderTrackingViewProps {
  initialOrder: OrderRecord | null;
  recentOrderNumbers: string[];
  onBackToShop: () => void;
}

export function OrderTrackingView({
  initialOrder,
  recentOrderNumbers,
  onBackToShop,
}: OrderTrackingViewProps) {
  const [order, setOrder] = useState<OrderRecord | null>(initialOrder);
  const [lookupInput, setLookupInput] = useState(initialOrder?.orderNumber ?? '');
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const fetchOrder = async (rawNumber: string) => {
    const cleaned = rawNumber.trim().toUpperCase().replace(/^#/, '');
    if (!cleaned) {
      setLookupError('Enter an order number such as MR-1042.');
      return;
    }

    setLoading(true);
    setLookupError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(cleaned)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Order not found.');
      }
      setOrder(data.order);
      setLookupInput(data.order.orderNumber);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Unable to retrieve order.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(lookupInput);
  };

  return (
    <section className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-neutral-200">
        <div>
          <button
            type="button"
            onClick={onBackToShop}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700 hover:text-neutral-900 hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to shop</span>
          </button>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-900">
            Order Tracking
          </h1>
        </div>

        {order && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-medium text-neutral-900 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print receipt</span>
          </button>
        )}
      </div>

      <div className="border border-neutral-200 bg-neutral-50 p-6">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Order ID (e.g. MR-1042)"
              className="w-full pl-10 pr-4 py-2.5 text-sm font-mono bg-white border border-neutral-300 focus:outline-none focus:border-neutral-900"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
          <span>Recent orders:</span>
          {Array.from(new Set(['MR-1042', ...recentOrderNumbers])).map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => fetchOrder(num)}
              className="font-mono text-neutral-900 hover:underline font-medium"
            >
              #{num}
            </button>
          ))}
        </div>

        {lookupError && <p className="mt-3 text-xs text-red-700">{lookupError}</p>}
      </div>

      {order && (
        <div className="space-y-6">
          <div className="bg-neutral-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <PackageCheck className="w-6 h-6 text-white shrink-0 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-wider text-white/70">
                  Order Status
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-0.5">
                  Order #{order.orderNumber} {order.status}
                </h2>
                <p className="text-xs text-white/80 mt-1">
                  Estimated delivery: <strong>{order.estimatedDelivery}</strong>
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right tabular-nums">
              <span className="text-xs text-white/70 block">Total</span>
              <span className="text-2xl font-semibold">${order.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid md:grid-cols-12 gap-6">
            <div className="md:col-span-5 border border-neutral-200 bg-white p-6 space-y-5">
              <h3 className="font-display text-xl font-semibold text-neutral-900 pb-2 border-b border-neutral-200">
                Shipment Timeline
              </h3>
              <ol className="space-y-5">
                {order.timeline.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    {step.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-neutral-900 shrink-0 mt-0.5" />
                    ) : (
                      <Clock className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className={`text-sm font-medium ${step.completed ? 'text-neutral-900' : 'text-neutral-500'}`}>
                        {step.label}
                      </p>
                      <p className="text-[11px] font-mono text-neutral-500">{step.timestamp}</p>
                      <p className="text-xs text-neutral-600 mt-0.5">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="md:col-span-7 border border-neutral-200 bg-white p-6 space-y-5">
              <h3 className="font-display text-xl font-semibold text-neutral-900 pb-2 border-b border-neutral-200">
                Order Details
              </h3>

              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0">
                        <ResilientImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-neutral-900 truncate">
                          {item.name} × {item.quantity}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {item.size} · {item.finish} · <span className="font-mono">{item.sku}</span>
                        </p>
                      </div>
                    </div>
                    <span className="font-medium text-neutral-900 tabular-nums">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-neutral-200 space-y-1.5 text-sm tabular-nums">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-neutral-900">
                    <span>Coupon ({order.discountCode})</span>
                    <span>-${order.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-600">
                  <span>Shipping ({order.shippingMethod === 'express' ? 'Express' : 'Standard'})</span>
                  <span>{order.shippingCost === 0 ? 'Free' : `$${order.shippingCost.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Tax</span>
                  <span>${order.taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold text-neutral-900 pt-2 border-t border-neutral-200">
                  <span>Total</span>
                  <span>${order.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-neutral-200 text-xs text-neutral-600">
                <div>
                  <p className="font-semibold text-neutral-900 mb-1">Shipping address</p>
                  <p>{order.customer.fullName}</p>
                  <p>{order.customer.address}</p>
                  <p>{order.customer.phone}</p>
                </div>
                <div>
                  <p className="font-semibold text-neutral-900 mb-1">Payment method</p>
                  <p>{order.paymentSummary}</p>
                  <p className="mt-1 text-neutral-500">{order.customer.email}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
