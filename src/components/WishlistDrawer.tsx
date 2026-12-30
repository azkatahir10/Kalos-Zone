import { Heart, Plus, Trash2, X } from 'lucide-react';
import { formatPKR } from '../data/products';
import { Product, ProductVariant } from '../types/store';
import { BrandImage } from './BrandImage';

interface WishlistDrawerProps {
  open: boolean;
  products: Product[];
  wishlistIds: string[];
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product, variant: ProductVariant) => void;
}

export function WishlistDrawer({
  open,
  products,
  wishlistIds,
  onClose,
  onToggleWishlist,
  onQuickAdd,
}: WishlistDrawerProps) {
  if (!open) return null;

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-title"
    >
      <div
        className="absolute inset-0 bg-[#2C181E]/45 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative w-full max-w-md h-full bg-[#FCF8F8] shadow-2xl border-l border-[#E8D5DA] flex flex-col animate-drawer-in">
        <div className="px-6 py-5 border-b border-[#E8D5DA] flex items-center justify-between">
          <div>
            <h2 id="wishlist-title" className="font-display text-xl font-semibold text-[#2C181E]">
              Saved Shades
            </h2>
            <p className="text-xs text-[#6E5159] mt-0.5 tabular-nums">
              {savedProducts.length} saved item(s)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved items"
            className="w-10 h-10 rounded-full hover:bg-[#F5E9EC] flex items-center justify-center text-[#2C181E] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#F5E9EC] flex items-center justify-center mb-4">
                <Heart className="w-6 h-6 text-[#B83858]" aria-hidden="true" />
              </div>
              <p className="font-display text-lg font-semibold text-[#2C181E]">
                No saved favorites yet
              </p>
              <p className="mt-1.5 text-sm text-[#6E5159] max-w-[26ch]">
                Tap the heart on any product to keep it here for your next order.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E8D5DA]">
              {savedProducts.map((product) => (
                <li key={product.id} className="py-4 first:pt-0 flex gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F5E9EC] shrink-0">
                    <BrandImage
                      src={product.image}
                      alt={product.imageAlt}
                      fallbackLabel={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#2C181E] leading-snug">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={`Remove ${product.name} from saved items`}
                        className="p-1 text-[#6E5159] hover:text-[#B83858] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-xs text-[#6E5159] mt-0.5">{product.categoryLabel}</p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#2C181E] tabular-nums">
                        {formatPKR(product.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(product, product.variants[0])}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#B83858] hover:bg-[#9B2C48] text-white text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add to Bag</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
