import { Check, Heart, MessageCircle, Minus, Plus, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatPKR } from '../data/products';
import { buildWhatsAppUrl } from '../hooks/useStoreState';
import { Product, ProductVariant } from '../types/store';
import { BrandImage } from './BrandImage';

interface ProductModalProps {
  product: Product | null;
  initialVariantId?: string;
  isWishlisted: boolean;
  whatsappNumber: string;
  onClose: () => void;
  onAddToBag: (product: Product, variant: ProductVariant, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
}

export function ProductModal({
  product,
  initialVariantId,
  isWishlisted,
  whatsappNumber,
  onClose,
  onAddToBag,
  onToggleWishlist,
}: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'highlights' | 'howto' | 'ingredients'>('highlights');

  useEffect(() => {
    if (product) {
      setSelectedVariantId(initialVariantId ?? product.variants[0].id);
      setQuantity(1);
      setActiveTab('highlights');
    }
  }, [product, initialVariantId]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = product.price + (activeVariant.priceDelta ?? 0);
  const totalPrice = unitPrice * quantity;

  const whatsappUrl = buildWhatsAppUrl(
    `Hello Kalos_Zone! I'd like to order:\n• ${product.name} (${activeVariant.label}) x${quantity} — ${formatPKR(totalPrice)}`,
    whatsappNumber
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        className="absolute inset-0 bg-[#2C181E]/55 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-[960px] max-h-[92vh] overflow-y-auto bg-[#FCF8F8] rounded-3xl shadow-2xl border border-[#E8D5DA] animate-modal-in">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#2C181E] flex items-center justify-center shadow-sm border border-[#E8D5DA] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* Sticky-style visual left */}
          <div className="md:col-span-6 bg-[#F5E9EC] min-h-[280px] md:min-h-[520px] relative">
            <BrandImage
              src={product.image}
              alt={product.imageAlt}
              fallbackLabel={product.name}
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Contiguous purchase module right */}
          <div className="md:col-span-6 p-6 md:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#6E5159] pr-10">
                <span>{product.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{product.sizeLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#2C181E] font-medium tabular-nums">
                  <Star className="w-3.5 h-3.5 text-[#B83858] fill-[#B83858]" aria-hidden="true" />
                  {product.rating.toFixed(1)} ({product.reviewCount})
                </span>
              </div>

              <h2
                id="pdp-title"
                className="mt-2 font-display text-2xl md:text-3xl font-semibold text-[#2C181E] leading-tight"
              >
                {product.name}
              </h2>

              <p className="mt-3 text-xl font-semibold text-[#2C181E] tabular-nums">
                {formatPKR(unitPrice)}
                <span className="ml-2.5 text-xs font-normal text-[#6E5159]">
                  In stock · 100% Authentic
                </span>
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#6E5159]">
                {product.description}
              </p>

              {/* Variant selector */}
              <div className="mt-6">
                <p className="text-xs font-semibold text-[#2C181E] mb-2.5">
                  {activeVariant.swatchHex ? 'Shade:' : 'Option:'}{' '}
                  <span className="font-normal text-[#6E5159]">{activeVariant.label}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const selected = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                          selected
                            ? 'border-[#2C181E] bg-[#2C181E] text-white'
                            : 'border-[#DEC7CE] bg-white text-[#2C181E] hover:border-[#B83858]'
                        }`}
                      >
                        {variant.swatchHex && (
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white/60 shrink-0"
                            style={{ backgroundColor: variant.swatchHex }}
                          />
                        )}
                        <span>{variant.label}</span>
                        {variant.priceDelta ? (
                          <span className={selected ? 'text-[#F3D5DD]' : 'text-[#6E5159]'}>
                            +{formatPKR(variant.priceDelta)}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Detail tabs */}
              <div className="mt-7 border-t border-[#E8D5DA] pt-5">
                <div className="flex items-center gap-5 border-b border-[#E8D5DA] text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setActiveTab('highlights')}
                    className={`pb-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                      activeTab === 'highlights'
                        ? 'border-[#B83858] text-[#2C181E]'
                        : 'border-transparent text-[#6E5159] hover:text-[#2C181E]'
                    }`}
                  >
                    Why You&apos;ll Love It
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('howto')}
                    className={`pb-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                      activeTab === 'howto'
                        ? 'border-[#B83858] text-[#2C181E]'
                        : 'border-transparent text-[#6E5159] hover:text-[#2C181E]'
                    }`}
                  >
                    How to Apply
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('ingredients')}
                    className={`pb-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                      activeTab === 'ingredients'
                        ? 'border-[#B83858] text-[#2C181E]'
                        : 'border-transparent text-[#6E5159] hover:text-[#2C181E]'
                    }`}
                  >
                    Details
                  </button>
                </div>

                <div className="mt-3.5 text-sm text-[#6E5159] leading-relaxed min-h-[78px]">
                  {activeTab === 'highlights' && (
                    <ul className="space-y-1.5">
                      {product.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-[#B83858] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {activeTab === 'howto' && <p>{product.howToUse}</p>}
                  {activeTab === 'ingredients' && <p>{product.ingredients}</p>}
                </div>
              </div>
            </div>

            {/* Purchase actions */}
            <div className="mt-7 pt-5 border-t border-[#E8D5DA] space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-[#DEC7CE] bg-white h-11 px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#2C181E] hover:bg-[#F5E9EC] transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold tabular-nums text-[#2C181E]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#2C181E] hover:bg-[#F5E9EC] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!activeVariant.inStock}
                  onClick={() => {
                    onAddToBag(product, activeVariant, quantity);
                    onClose();
                  }}
                  className={`flex-1 h-11 px-5 rounded-full text-sm font-medium transition-colors whitespace-nowrap tabular-nums ${
                    activeVariant.inStock
                      ? 'bg-[#B83858] hover:bg-[#9B2C48] text-white cursor-pointer'
                      : 'bg-[#E8D5DA] text-[#6E5159] cursor-not-allowed'
                  }`}
                >
                  {activeVariant.inStock
                    ? `Add to Bag · ${formatPKR(totalPrice)}`
                    : 'Sold Out'}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from saved shades' : 'Save this product'}
                  aria-pressed={isWishlisted}
                  className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                    isWishlisted
                      ? 'border-[#B83858] bg-[#FBEBEF] text-[#B83858]'
                      : 'border-[#DEC7CE] bg-white text-[#6E5159] hover:text-[#2C181E]'
                  }`}
                >
                  <Heart
                    className="w-4 h-4"
                    fill={isWishlisted ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 px-4 rounded-full border border-[#DEC7CE] bg-white hover:bg-[#F5E9EC] text-[#2C181E] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#B83858]" aria-hidden="true" />
                <span>Order this shade directly on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
