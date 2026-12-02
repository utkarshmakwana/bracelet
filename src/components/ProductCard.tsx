import { Check, Star } from 'lucide-react';
import { useState } from 'react';
import type { BraceletProduct } from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ProductCardProps {
  product: BraceletProduct;
  onSelectProduct: (product: BraceletProduct) => void;
  onQuickAdd: (product: BraceletProduct) => void;
}

export function ProductCard({
  product,
  onSelectProduct,
  onQuickAdd,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock <= 0) return;
    onQuickAdd(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col bg-white">
      {/* Clean WooCommerce 4:3 product image without floating icon clutter */}
      <div className="relative aspect-[4/3] bg-neutral-100 overflow-hidden mb-3.5">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-neutral-900"
          aria-label={`View ${product.name}`}
        >
          <ResilientImage
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        {product.compareAtPrice && (
          <span className="absolute top-2.5 left-2.5 bg-neutral-900 text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5">
            Sale
          </span>
        )}
      </div>

      {/* Classic WooCommerce Product Metadata */}
      <div className="flex flex-col flex-1">
        <span className="text-[11px] uppercase tracking-wider text-neutral-500">
          {product.category}
        </span>

        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="text-left mt-1 focus-visible:outline-2 focus-visible:outline-neutral-900"
        >
          <h3 className="text-[16px] font-semibold text-neutral-900 leading-snug group-hover:underline underline-offset-4">
            {product.name}
          </h3>
        </button>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-[15px] font-semibold text-neutral-900">
              ${product.price.toFixed(2)}
            </span>
            {product.compareAtPrice && (
              <span className="text-xs text-neutral-400 line-through">
                ${product.compareAtPrice.toFixed(2)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-xs text-neutral-500 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span className="font-medium text-neutral-800">{product.rating.toFixed(1)}</span>
            <span>({product.reviewCount})</span>
          </div>
        </div>

        {/* Clean WooCommerce Add to Cart Button */}
        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={handleQuickAdd}
            className={`flex-1 min-h-[40px] px-4 py-2 text-xs font-medium transition-colors duration-150 inline-flex items-center justify-center gap-1.5 whitespace-nowrap border ${
              product.stock <= 0
                ? 'bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed'
                : justAdded
                ? 'bg-neutral-800 border-neutral-800 text-white'
                : 'bg-white border-neutral-900 text-neutral-900 hover:bg-neutral-900 hover:text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : product.stock <= 0 ? (
              <span>Out of stock</span>
            ) : (
              <span>Add to cart</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="min-h-[40px] px-3 py-2 text-xs font-medium text-neutral-600 hover:text-neutral-900 underline underline-offset-4 whitespace-nowrap"
          >
            Select options
          </button>
        </div>
      </div>
    </article>
  );
}
