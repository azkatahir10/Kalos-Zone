import { Heart, Plus } from 'lucide-react';
import { useState } from 'react';
import { formatPKR } from '../data/products';
import { Product, ProductVariant } from '../types/store';
import { BrandImage } from './BrandImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onSelectProduct: (product: Product, initialVariantId: string) => void;
  onQuickAdd: (product: Product, variant: ProductVariant) => void;
  onToggleWishlist: (productId: string) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onSelectProduct,
  onQuickAdd,
  onToggleWishlist,
}: ProductCardProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const displayPrice = product.price + (activeVariant.priceDelta ?? 0);

  return (
    <article className="group flex flex-col h-full bg-white rounded-2xl overflow-hidden border border-[#E8D5DA] hover:border-[#D5B5BE] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-12px_rgba(44,24,30,0.12)]">
      {/* Uniform 4:3 product photography */}
      <div className="relative aspect-[4/3] w-full bg-[#F5E9EC] overflow-hidden">
        <button
          type="button"
          onClick={() => onSelectProduct(product, activeVariant.id)}
          className="block w-full h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B83858]"
          aria-label={`View details for ${product.name}`}
        >
          <BrandImage
            src={product.image}
            alt={product.imageAlt}
            fallbackLabel={product.name}
            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from saved items`
              : `Save ${product.name}`
          }
          aria-pressed={isWishlisted}
          className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer bg-white/90 backdrop-blur-sm hover:bg-white shadow-sm ${
            isWishlisted ? 'text-[#B83858]' : 'text-[#6E5159] hover:text-[#2C181E]'
          }`}
        >
          <Heart
            className="w-4 h-4"
            fill={isWishlisted ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Consistent metadata + aligned pricing baseline */}
      <div className="flex flex-col flex-1 p-5">
        <p className="text-xs font-medium text-[#6E5159]">
          <span>{product.categoryLabel}</span>
          {product.tag && (
            <>
              <span className="mx-1.5 text-[#C99CA8]" aria-hidden="true">·</span>
              <span className="text-[#B83858]">{product.tag}</span>
            </>
          )}
        </p>

        <h3 className="mt-1.5 font-display text-[19px] font-semibold leading-snug text-[#2C181E]">
          <button
            type="button"
            onClick={() => onSelectProduct(product, activeVariant.id)}
            className="text-left hover:text-[#B83858] transition-colors cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-1 text-sm text-[#6E5159] leading-relaxed">
          {product.tagline}
        </p>

        {/* Interactive variant dots or quiet size options */}
        <div className="mt-4 flex items-center justify-between gap-2 min-h-[28px]">
          <div className="flex items-center gap-1.5 flex-wrap">
            {product.variants.map((variant) => {
              const selected = variant.id === activeVariant.id;
              if (variant.swatchHex) {
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    title={variant.label}
                    aria-label={`Select shade ${variant.label}`}
                    aria-pressed={selected}
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      selected
                        ? 'ring-2 ring-[#2C181E] ring-offset-2'
                        : 'ring-1 ring-[#D5B5BE] hover:ring-[#6E5159]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full block"
                      style={{ backgroundColor: variant.swatchHex }}
                    />
                  </button>
                );
              }
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  aria-pressed={selected}
                  className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-[#2C181E] text-white'
                      : 'bg-[#F5E9EC] text-[#6E5159] hover:text-[#2C181E]'
                  }`}
                >
                  {variant.label.replace(' Standard', '').replace(' Full Size', '')}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-[#6E5159] truncate max-w-[110px]">
            {activeVariant.swatchHex ? activeVariant.label : ''}
          </span>
        </div>

        {/* Bottom baseline price + quick-add CTA */}
        <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-[#F1E4E7]">
          <p className="text-[16px] font-semibold text-[#2C181E] tabular-nums whitespace-nowrap">
            {formatPKR(displayPrice)}
          </p>

          <button
            type="button"
            disabled={!activeVariant.inStock}
            onClick={() => onQuickAdd(product, activeVariant)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83858] ${
              activeVariant.inStock
                ? 'bg-[#F5E9EC] hover:bg-[#B83858] text-[#2C181E] hover:text-white cursor-pointer'
                : 'bg-[#F1E4E7] text-[#8E7078] cursor-not-allowed'
            }`}
          >
            {activeVariant.inStock ? (
              <>
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add</span>
              </>
            ) : (
              <span>Sold Out</span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
