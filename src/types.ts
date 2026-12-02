export type ProductCategory =
  | 'All Pieces'
  | 'Gold Vermeil'
  | 'Sterling Silver'
  | 'Beaded & Stone'
  | 'Leather & Sets';

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface ProductSpecs {
  bandWidth: string;
  weight: string;
  claspType: string;
  materialGrade: string;
  workshopOrigin: string;
  careNote: string;
}

export interface BraceletProduct {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: Exclude<ProductCategory, 'All Pieces'>;
  materialSummary: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  statusNote: string;
  rating: number;
  reviewCount: number;
  stock: number;
  shortDescription: string;
  fullDescription: string;
  sizes: string[];
  finishes: string[];
  specs: ProductSpecs;
  reviews: ProductReview[];
}

export interface CartItem {
  key: string;
  productId: string;
  sku: string;
  name: string;
  category: string;
  image: string;
  price: number;
  size: string;
  finish: string;
  quantity: number;
}

export interface CouponValidationResult {
  valid: boolean;
  code: string;
  discountType: 'percent' | 'fixed' | 'shipping';
  value: number;
  description: string;
  discountAmount: number;
  freeShipping: boolean;
  message?: string;
}

export type PaymentMethod = 'card' | 'express_wallet' | 'cod';

export type ShippingMethod = 'standard' | 'express';

export interface CheckoutFormData {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  orderNotes: string;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  cardLast4?: string;
  cardBrand?: string;
}

export interface OrderTimelineStep {
  label: string;
  timestamp: string;
  detail: string;
  completed: boolean;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  status: 'Confirmed — Preparing Shipment' | 'Artisan Inspection' | 'In Transit' | 'Delivered';
  customer: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
  };
  items: CartItem[];
  subtotal: number;
  discountCode: string | null;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  total: number;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  paymentSummary: string;
  estimatedDelivery: string;
  timeline: OrderTimelineStep[];
}

export interface JournalArticle {
  id: string;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  author: string;
  publishedDate: string;
  readTime: string;
  paragraphs: string[];
  atelierTip: string;
}
