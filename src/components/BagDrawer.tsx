import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatPKR } from '../data/products';
import { CartItem } from '../types/store';
import { BrandImage } from './BrandImage';

interface BagDrawerProps {
  open: boolean;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  freeDeliveryThreshold: number;
  onClose: () => void;
  onUpdateQuantity: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onProceedCheckout: () => void;
}

export function BagDrawer({
  open,
  items,
  subtotal,
  shipping,
  total,
  freeDeliveryThreshold,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedCheckout,
}: BagDrawerProps) {
  if (!open) return null;

  const remainingForFree = Math.max(0, freeDeliveryThreshold - subtotal);
  const progressPct =
    freeDeliveryThreshold > 0 ? Math.min(100, (subtotal / freeDeliveryThreshold) * 100) : 100;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
    >
      <div
        className="absolute inset-0 bg-[#2C181E]/45 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative w-full max-w-md h-full bg-[#FCF8F8] shadow-2xl border-l border-[#E8D5DA] flex flex-col animate-drawer-in">
        <div className="px-6 py-5 border-b border-[#E8D5DA] flex items-center justify-between">
          <div>
            <h2 id="bag-drawer-title" className="font-display text-xl font-semibold text-[#2C181E]">
              Your Beauty Bag
            </h2>
            <p className="text-xs text-[#6E5159] mt-0.5 tabular-nums">
              {items.reduce((s, i) => s + i.quantity, 0)} item(s) selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-10 h-10 rounded-full hover:bg-[#F5E9EC] flex items-center justify-center text-[#2C181E] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Free delivery meter */}
        {items.length > 0 && (
          <div className="px-6 py-3.5 bg-[#F5E9EC]/80 border-b border-[#E8D5DA]">
            <p className="text-xs text-[#2C181E] tabular-nums">
              {remainingForFree === 0 ? (
                <span className="font-medium text-[#B83858]">
                  You unlocked free nationwide delivery.
                </span>
              ) : (
                <>
                  Add <strong className="font-semibold">{formatPKR(remainingForFree)}</strong> more for free delivery across Pakistan.
                </>
              )}
            </p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[#E5D0D6] overflow-hidden">
              <div
                className="h-full bg-[#B83858] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#F5E9EC] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#B83858]" aria-hidden="true" />
              </div>
              <p className="font-display text-lg font-semibold text-[#2C181E]">
                Your bag is empty
              </p>
              <p className="mt-1.5 text-sm text-[#6E5159] max-w-[26ch]">
                Explore authentic lip oils, serums, blush compacts, and satin brush sets.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-5 py-2.5 rounded-full bg-[#B83858] hover:bg-[#9B2C48] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E8D5DA]">
              {items.map((item) => (
                <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F5E9EC] shrink-0">
                    <BrandImage
                      src={item.image}
                      alt={item.name}
                      fallbackLabel={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#2C181E] leading-snug truncate">
                        {item.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.name} from bag`}
                        className="p-1 text-[#6E5159] hover:text-[#B83858] transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-1 flex items-center gap-1.5 text-xs text-[#6E5159]">
                      {item.swatchHex && (
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-[#DEC7CE]"
                          style={{ backgroundColor: item.swatchHex }}
                        />
                      )}
                      <span>{item.variantLabel}</span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-full border border-[#DEC7CE] bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#2C181E] hover:bg-[#F5E9EC] rounded-full cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#2C181E]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#2C181E] hover:bg-[#F5E9EC] rounded-full cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="text-sm font-semibold text-[#2C181E] tabular-nums">
                        {formatPKR(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Summary footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 bg-white border-t border-[#E8D5DA] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#6E5159]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#2C181E]">{formatPKR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[#6E5159]">
                <span>Nationwide Delivery</span>
                <span className="tabular-nums text-[#2C181E]">
                  {shipping === 0 ? 'Free' : formatPKR(shipping)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#F1E4E7] font-semibold text-[#2C181E] text-base">
                <span>Total</span>
                <span className="tabular-nums">{formatPKR(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full min-h-[46px] rounded-full bg-[#B83858] hover:bg-[#9B2C48] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
            <p className="text-center text-xs text-[#6E5159]">
              Easypaisa &amp; Cash on Delivery available at checkout
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
