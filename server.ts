import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_PRODUCTS,
  JOURNAL_ARTICLES,
  SEEDED_SAMPLE_ORDER,
} from './src/data/storeData.ts';
import type {
  BraceletProduct,
  CartItem,
  CheckoutFormData,
  CouponValidationResult,
  OrderRecord,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

// In-memory store state initialized from catalog data
const products: BraceletProduct[] = structuredClone(INITIAL_PRODUCTS);
const orders = new Map<string, OrderRecord>([
  [SEEDED_SAMPLE_ORDER.orderNumber, structuredClone(SEEDED_SAMPLE_ORDER)],
  ['VA-1042', { ...structuredClone(SEEDED_SAMPLE_ORDER), orderNumber: 'VA-1042' }],
]);
let nextOrderSeq = 1043;

function validateCoupon(rawCode: string, subtotal: number): CouponValidationResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return {
      valid: false,
      code: '',
      discountType: 'fixed',
      value: 0,
      description: '',
      discountAmount: 0,
      freeShipping: false,
      message: 'Enter a promo code to apply.',
    };
  }

  if (code === 'SAVE10' || code === 'ATELIER10') {
    const discountAmount = Number((subtotal * 0.1).toFixed(2));
    return {
      valid: true,
      code,
      discountType: 'percent',
      value: 10,
      description: '10% off order',
      discountAmount,
      freeShipping: false,
    };
  }

  if (code === 'WELCOME15') {
    if (subtotal < 90) {
      return {
        valid: false,
        code,
        discountType: 'fixed',
        value: 15,
        description: '$15 off orders $90+',
        discountAmount: 0,
        freeShipping: false,
        message: 'WELCOME15 requires a minimum subtotal of $90.00.',
      };
    }
    return {
      valid: true,
      code,
      discountType: 'fixed',
      value: 15,
      description: '$15 off order',
      discountAmount: 15,
      freeShipping: false,
    };
  }

  if (code === 'FREESHIP') {
    return {
      valid: true,
      code,
      discountType: 'shipping',
      value: 0,
      description: 'Free standard shipping',
      discountAmount: 0,
      freeShipping: true,
    };
  }

  return {
    valid: false,
    code,
    discountType: 'fixed',
    value: 0,
    description: '',
    discountAmount: 0,
    freeShipping: false,
    message: `Code "${code}" is not valid. Try SAVE10 or WELCOME15.`,
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/products', (_req, res) => {
  res.json({ products });
});

app.get('/api/journal', (_req, res) => {
  res.json({ articles: JOURNAL_ARTICLES });
});

app.post('/api/products/:id/reviews', (req, res) => {
  const { id } = req.params;
  const { author, location, rating, comment } = req.body ?? {};

  const product = products.find((p) => p.id === id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const trimmedAuthor = typeof author === 'string' ? author.trim() : '';
  const trimmedLocation = typeof location === 'string' ? location.trim() : 'Verified Buyer';
  const trimmedComment = typeof comment === 'string' ? comment.trim() : '';
  const numericRating = Number(rating);

  if (!trimmedAuthor || trimmedComment.length < 6 || !Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({
      error: 'Please provide your name, a rating (1–5), and a brief review.',
    });
  }

  const newReview = {
    id: `rev-${Date.now()}`,
    author: trimmedAuthor.slice(0, 60),
    location: (trimmedLocation || 'Verified Buyer').slice(0, 60),
    rating: Math.round(numericRating),
    date: new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    }),
    comment: trimmedComment.slice(0, 600),
    verifiedPurchase: true,
  };

  product.reviews.unshift(newReview);
  product.reviewCount = product.reviews.length;
  const totalRating = product.reviews.reduce((sum, r) => sum + r.rating, 0);
  product.rating = Number((totalRating / product.reviewCount).toFixed(1));

  return res.status(201).json({ product, review: newReview });
});

app.post('/api/coupons/validate', (req, res) => {
  const { code, subtotal } = req.body ?? {};
  const numericSubtotal = Number(subtotal);
  if (typeof code !== 'string' || !Number.isFinite(numericSubtotal) || numericSubtotal < 0) {
    return res.status(400).json({ error: 'Invalid coupon validation request.' });
  }
  const result = validateCoupon(code, numericSubtotal);
  return res.json(result);
});

app.post('/api/orders', (req, res) => {
  const { items, form, couponCode } = req.body as {
    items?: CartItem[];
    form?: CheckoutFormData;
    couponCode?: string | null;
  };

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your shopping cart is empty.' });
  }

  if (
    !form ||
    !form.fullName?.trim() ||
    !form.email?.trim() ||
    !form.phone?.trim() ||
    !form.addressLine1?.trim() ||
    !form.city?.trim() ||
    !form.postalCode?.trim() ||
    !form.country?.trim()
  ) {
    return res.status(400).json({ error: 'Please complete all required billing and shipping fields.' });
  }

  const verifiedItems: CartItem[] = [];
  let subtotal = 0;

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      return res.status(400).json({ error: `Product "${item.name}" is unavailable.` });
    }
    const qty = Math.max(1, Math.min(10, Math.floor(Number(item.quantity) || 1)));
    if (product.stock < qty) {
      return res.status(400).json({ error: `Only ${product.stock} remaining in stock for ${product.name}.` });
    }
    subtotal += product.price * qty;
    verifiedItems.push({
      key: item.key,
      productId: product.id,
      sku: product.sku,
      name: product.name,
      category: product.category,
      image: product.image,
      price: product.price,
      size: item.size || product.sizes[0],
      finish: item.finish || product.finishes[0],
      quantity: qty,
    });
  }

  for (const item of verifiedItems) {
    const product = products.find((p) => p.id === item.productId);
    if (product) {
      product.stock = Math.max(0, product.stock - item.quantity);
    }
  }

  let appliedCode: string | null = null;
  let discountAmount = 0;
  let freeShippingByCoupon = false;

  if (couponCode && couponCode.trim()) {
    const coupon = validateCoupon(couponCode, subtotal);
    if (coupon.valid) {
      appliedCode = coupon.code;
      discountAmount = coupon.discountAmount;
      freeShippingByCoupon = coupon.freeShipping;
    }
  }

  const shippingMethod = form.shippingMethod === 'express' ? 'express' : 'standard';
  let shippingCost = 0;
  if (shippingMethod === 'express') {
    shippingCost = 24;
  } else {
    shippingCost = subtotal >= 150 || freeShippingByCoupon ? 0 : 12;
  }

  const taxableBase = Math.max(0, subtotal - discountAmount);
  const taxAmount = Number((taxableBase * 0.08).toFixed(2));
  const total = Number((taxableBase + shippingCost + taxAmount).toFixed(2));

  const orderNumber = `MR-${nextOrderSeq++}`;
  const now = new Date();
  const formattedTime = now.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const estDate = new Date(now.getTime() + (shippingMethod === 'express' ? 2 : 5) * 86400000);
  const estimatedDelivery = estDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  let paymentSummary = 'Card Payment · Paid';
  if (form.paymentMethod === 'card') {
    const brand = form.cardBrand || 'Card';
    const last4 = form.cardLast4 || '4242';
    paymentSummary = `${brand} ending in ${last4} · Paid`;
  } else if (form.paymentMethod === 'express_wallet') {
    paymentSummary = 'Express Wallet · Paid';
  } else if (form.paymentMethod === 'cod') {
    paymentSummary = `Cash on Delivery · $${total.toFixed(2)} due on arrival`;
  }

  const fullAddress = [
    form.addressLine1.trim(),
    form.addressLine2?.trim(),
    `${form.city.trim()}${form.region?.trim() ? `, ${form.region.trim()}` : ''} ${form.postalCode.trim()}`,
    form.country.trim(),
  ]
    .filter(Boolean)
    .join(', ');

  const newOrder: OrderRecord = {
    orderNumber,
    createdAt: now.toISOString(),
    status: 'Confirmed — Preparing Shipment',
    customer: {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: fullAddress,
    },
    items: verifiedItems,
    subtotal: Number(subtotal.toFixed(2)),
    discountCode: appliedCode,
    discountAmount,
    shippingCost,
    taxAmount,
    total,
    shippingMethod,
    paymentMethod: form.paymentMethod,
    paymentSummary,
    estimatedDelivery,
    timeline: [
      {
        label: 'Order Confirmed',
        timestamp: formattedTime,
        detail: `Order #${orderNumber} received (${paymentSummary}).`,
        completed: true,
      },
      {
        label: 'Quality Check & Packing',
        timestamp: 'Within 12 hours',
        detail: 'Clasp tension check, sizing verification, and gift box packing.',
        completed: false,
      },
      {
        label: 'Shipped',
        timestamp: 'Pending pickup',
        detail:
          shippingMethod === 'express'
            ? '2-Day Express Insured Courier.'
            : 'Standard Insured Ground Shipping.',
        completed: false,
      },
      {
        label: 'Estimated Delivery',
        timestamp: estimatedDelivery,
        detail: 'Signature required on delivery.',
        completed: false,
      },
    ],
  };

  orders.set(orderNumber, newOrder);

  return res.status(201).json({ order: newOrder, products });
});

app.get('/api/orders/:orderNumber', (req, res) => {
  const normalized = req.params.orderNumber.trim().toUpperCase().replace(/^#/, '');
  const order = orders.get(normalized);
  if (!order) {
    return res.status(404).json({
      error: `Order "#${normalized}" could not be found. Try sample order MR-1042 or check your order confirmation number.`,
    });
  }
  return res.json({ order });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mercer & Reed server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
