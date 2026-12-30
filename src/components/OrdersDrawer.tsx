import { ClipboardList, Copy, MessageCircle, X } from 'lucide-react';
import { formatPKR } from '../data/products';
import { buildOrderMessage, buildWhatsAppUrl } from '../hooks/useStoreState';
import { SavedOrder } from '../types/store';

interface OrdersDrawerProps {
  open: boolean;
  orders: SavedOrder[];
  whatsappNumber: string;
  brandName: string;
  onClose: () => void;
  onToast: (text: string) => void;
}

export function OrdersDrawer({
  open,
  orders,
  whatsappNumber,
  brandName,
  onClose,
  onToast,
}: OrdersDrawerProps) {
  if (!open) return null;

  const handleCopy = async (order: SavedOrder) => {
    try {
      await navigator.clipboard.writeText(buildOrderMessage(order, brandName));
      onToast(`Order ${order.id} copied for Instagram DM.`);
    } catch {
      onToast('Could not copy automatically.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="orders-title"
    >
      <div
        className="absolute inset-0 bg-[#2C181E]/45 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative w-full max-w-md h-full bg-[#FCF8F8] shadow-2xl border-l border-[#E8D5DA] flex flex-col animate-drawer-in">
        <div className="px-6 py-5 border-b border-[#E8D5DA] flex items-center justify-between">
          <div>
            <h2 id="orders-title" className="font-display text-xl font-semibold text-[#2C181E]">
              My Orders
            </h2>
            <p className="text-xs text-[#6E5159] mt-0.5 tabular-nums">
              {orders.length} order(s) placed on this device
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order history"
            className="w-10 h-10 rounded-full hover:bg-[#F5E9EC] flex items-center justify-center text-[#2C181E] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {orders.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#F5E9EC] flex items-center justify-center mb-4">
                <ClipboardList className="w-6 h-6 text-[#B83858]" aria-hidden="true" />
              </div>
              <p className="font-display text-lg font-semibold text-[#2C181E]">
                No orders placed yet
              </p>
              <p className="mt-1.5 text-sm text-[#6E5159] max-w-[26ch]">
                Your confirmed Easypaisa and Cash on Delivery receipts will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl bg-white border border-[#E8D5DA] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#2C181E] tabular-nums">{order.id}</p>
                      <p className="text-xs text-[#6E5159] mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString('en-PK', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {order.paymentMethod === 'easypaisa' ? 'Easypaisa' : 'COD'}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-[#2C181E] tabular-nums">
                      {formatPKR(order.total)}
                    </p>
                  </div>

                  <p className="text-xs font-medium text-[#B83858]">{order.status}</p>

                  <ul className="space-y-1 text-xs text-[#6E5159] border-t border-[#F1E4E7] pt-2.5">
                    {order.items.map((item) => (
                      <li key={item.key} className="flex justify-between gap-2">
                        <span className="truncate">
                          {item.name} ({item.variantLabel}) × {item.quantity}
                        </span>
                        <span className="tabular-nums shrink-0 text-[#2C181E]">
                          {formatPKR(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center gap-2 pt-2">
                    <a
                      href={buildWhatsAppUrl(
                        buildOrderMessage(order, brandName),
                        whatsappNumber
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 h-9 rounded-full bg-[#F5E9EC] hover:bg-[#B83858] text-[#2C181E] hover:text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(order)}
                      className="flex-1 h-9 rounded-full border border-[#DEC7CE] bg-white hover:bg-[#FCF8F8] text-[#2C181E] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#B83858]" aria-hidden="true" />
                      <span>Copy DM</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
