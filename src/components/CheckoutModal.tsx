import { Check, Copy, MessageCircle, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { PAKISTAN_CITIES, formatPKR } from '../data/products';
import { buildOrderMessage, buildWhatsAppUrl } from '../hooks/useStoreState';
import {
  CartItem,
  CustomerDetails,
  PaymentMethod,
  SavedOrder,
  StoreSettings,
} from '../types/store';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  settings: StoreSettings;
  onClose: () => void;
  onPlaceOrder: (customer: CustomerDetails, paymentMethod: PaymentMethod) => Promise<SavedOrder>;
  onToast: (text: string) => void;
}

export function CheckoutModal({
  open,
  items,
  subtotal,
  shipping,
  total,
  settings,
  onClose,
  onPlaceOrder,
  onToast,
}: CheckoutModalProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState(PAKISTAN_CITIES[0]);
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('easypaisa');
  const [trxId, setTrxId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<SavedOrder | null>(null);

  if (!open) return null;

  const handleClose = () => {
    setConfirmedOrder(null);
    setError('');
    onClose();
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast(`${label} copied.`);
    } catch {
      onToast(`Unable to copy automatically. Select text manually.`);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setError('Please complete your full name, phone number, and street address.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid Pakistan phone number (e.g. 0300-1234567).');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const order = await onPlaceOrder(
        {
          fullName: fullName.trim(),
          phone: phone.trim(),
          city,
          address: address.trim(),
          postalCode: postalCode.trim() || undefined,
          notes: notes.trim() || undefined,
          trxId: paymentMethod === 'easypaisa' ? trxId.trim() || undefined : undefined,
        },
        paymentMethod
      );
      setConfirmedOrder(order);
      onToast(`Order ${order.id} confirmed.`);
    } catch {
      setError('Could not save your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
    >
      <div
        className="absolute inset-0 bg-[#2C181E]/55 backdrop-blur-xs"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-[780px] max-h-[92vh] overflow-y-auto bg-[#FCF8F8] rounded-3xl shadow-2xl border border-[#E8D5DA] animate-modal-in">
        <div className="sticky top-0 z-10 bg-[#FCF8F8] px-6 md:px-8 py-5 border-b border-[#E8D5DA] flex items-center justify-between">
          <div>
            <h2 id="checkout-title" className="font-display text-2xl font-semibold text-[#2C181E]">
              {confirmedOrder ? `Order ${confirmedOrder.id} Confirmed` : 'Checkout'}
            </h2>
            <p className="text-xs text-[#6E5159] mt-0.5">
              {confirmedOrder
                ? confirmedOrder.status
                : 'Nationwide delivery across Pakistan · 2 to 6 working days'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close checkout"
            className="w-10 h-10 rounded-full hover:bg-[#F5E9EC] flex items-center justify-center text-[#2C181E] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-6 md:p-8 space-y-6">
            <div className="flex items-start gap-4 p-5 rounded-2xl bg-[#F5E9EC]">
              <div className="w-10 h-10 rounded-full bg-[#B83858] text-white flex items-center justify-center shrink-0">
                <Check className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-semibold text-[#2C181E]">
                  Thank you, {confirmedOrder.customer.fullName}!
                </p>
                <p className="mt-1 text-sm text-[#6E5159] leading-relaxed">
                  Your order summary has been saved under My Orders. You can send this receipt directly on WhatsApp or copy it for Instagram DM ({settings.instagramHandle}) for fastest dispatch confirmation.
                </p>
              </div>
            </div>

            <div className="border-t border-b border-[#E8D5DA] py-5 space-y-3">
              <p className="text-xs font-semibold text-[#6E5159]">Order Receipt</p>
              <ul className="space-y-2 text-sm">
                {confirmedOrder.items.map((item) => (
                  <li key={item.key} className="flex items-center justify-between gap-4">
                    <span className="text-[#2C181E]">
                      {item.name} ({item.variantLabel}) × {item.quantity}
                    </span>
                    <span className="tabular-nums text-[#2C181E] font-medium">
                      {formatPKR(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 border-t border-[#F1E4E7] space-y-1 text-sm">
                <div className="flex justify-between text-[#6E5159]">
                  <span>Payment</span>
                  <span className="text-[#2C181E]">
                    {confirmedOrder.paymentMethod === 'easypaisa'
                      ? `Easypaisa Transfer${confirmedOrder.customer.trxId ? ` (${confirmedOrder.customer.trxId})` : ''}`
                      : 'Cash on Delivery'}
                  </span>
                </div>
                <div className="flex justify-between text-[#6E5159]">
                  <span>Delivering to</span>
                  <span className="text-[#2C181E] text-right max-w-[60%]">
                    {confirmedOrder.customer.address}, {confirmedOrder.customer.city}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-[#2C181E] text-base pt-2">
                  <span>Total Amount</span>
                  <span className="tabular-nums">{formatPKR(confirmedOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={buildWhatsAppUrl(
                  buildOrderMessage(confirmedOrder, settings.brandName),
                  settings.whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[200px] min-h-[46px] px-5 rounded-full bg-[#B83858] hover:bg-[#9B2C48] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send Order on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    buildOrderMessage(confirmedOrder, settings.brandName),
                    'Instagram DM order message'
                  )
                }
                className="flex-1 min-w-[200px] min-h-[46px] px-5 rounded-full border border-[#DEC7CE] bg-white hover:bg-[#F5E9EC] text-[#2C181E] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Copy className="w-4 h-4 text-[#B83858]" aria-hidden="true" />
                <span>Copy for Instagram DM</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            {error && (
              <p
                role="alert"
                className="text-sm text-[#9B2C48] bg-[#FBEBEF] border border-[#EABAC6] rounded-xl px-4 py-3"
              >
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ck-name" className="block text-xs font-semibold text-[#2C181E] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="ck-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ayesha Khan"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DEC7CE] bg-white text-sm text-[#2C181E] focus:outline-none focus:ring-2 focus:ring-[#B83858]/30 focus:border-[#B83858]"
                />
              </div>

              <div>
                <label htmlFor="ck-phone" className="block text-xs font-semibold text-[#2C181E] mb-1.5">
                  WhatsApp / Phone Number *
                </label>
                <input
                  id="ck-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DEC7CE] bg-white text-sm text-[#2C181E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B83858]/30 focus:border-[#B83858]"
                />
              </div>

              <div>
                <label htmlFor="ck-city" className="block text-xs font-semibold text-[#2C181E] mb-1.5">
                  City *
                </label>
                <select
                  id="ck-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DEC7CE] bg-white text-sm text-[#2C181E] focus:outline-none focus:ring-2 focus:ring-[#B83858]/30 focus:border-[#B83858]"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ck-postal" className="block text-xs font-semibold text-[#2C181E] mb-1.5">
                  Postal Code (Optional)
                </label>
                <input
                  id="ck-postal"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="54000"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DEC7CE] bg-white text-sm text-[#2C181E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B83858]/30 focus:border-[#B83858]"
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="ck-address" className="block text-xs font-semibold text-[#2C181E] mb-1.5">
                  Complete Street Address *
                </label>
                <input
                  id="ck-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House #, Street, Sector / Block, Landmark"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DEC7CE] bg-white text-sm text-[#2C181E] focus:outline-none focus:ring-2 focus:ring-[#B83858]/30 focus:border-[#B83858]"
                />
              </div>
            </div>

            {/* Payment method */}
            <div className="space-y-3 pt-2 border-t border-[#E8D5DA]">
              <p className="text-xs font-semibold text-[#2C181E]">Payment Method</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('easypaisa')}
                  aria-pressed={paymentMethod === 'easypaisa'}
                  className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                    paymentMethod === 'easypaisa'
                      ? 'border-[#B83858] bg-[#FBEBEF]'
                      : 'border-[#DEC7CE] bg-white hover:border-[#B83858]/60'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#2C181E]">Easypaisa Transfer</p>
                  <p className="text-xs text-[#6E5159] mt-0.5">Instant mobile wallet transfer</p>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  aria-pressed={paymentMethod === 'cod'}
                  className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'border-[#B83858] bg-[#FBEBEF]'
                      : 'border-[#DEC7CE] bg-white hover:border-[#B83858]/60'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#2C181E]">Cash on Delivery (COD)</p>
                  <p className="text-xs text-[#6E5159] mt-0.5">Pay when parcel arrives</p>
                </button>
              </div>

              {paymentMethod === 'easypaisa' && (
                <div className="p-4 rounded-2xl bg-white border border-[#E8D5DA] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm">
                      <p className="font-medium text-[#2C181E]">
                        Account Title: {settings.easypaisaTitle}
                      </p>
                      <p className="text-[#6E5159] tabular-nums">
                        Easypaisa Number: {settings.easypaisaNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(settings.easypaisaNumber, 'Easypaisa number')
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DEC7CE] text-xs font-medium text-[#2C181E] hover:bg-[#F5E9EC] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#B83858]" aria-hidden="true" />
                      <span>Copy</span>
                    </button>
                  </div>
                  <div>
                    <label htmlFor="ck-trx" className="block text-xs font-medium text-[#6E5159] mb-1">
                      Transaction ID (Optional — you can also send screenshot on WhatsApp)
                    </label>
                    <input
                      id="ck-trx"
                      type="text"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder="e.g. 8842109451"
                      className="w-full h-10 px-3 rounded-lg border border-[#DEC7CE] bg-[#FCF8F8] text-sm text-[#2C181E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B83858]/30 focus:border-[#B83858]"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="ck-notes" className="block text-xs font-semibold text-[#2C181E] mb-1.5">
                Order Note (Optional)
              </label>
              <textarea
                id="ck-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gift note, preferred delivery timing, or shade request..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DEC7CE] bg-white text-sm text-[#2C181E] focus:outline-none focus:ring-2 focus:ring-[#B83858]/30 focus:border-[#B83858]"
              />
            </div>

            {/* Order summary & submit */}
            <div className="pt-4 border-t border-[#E8D5DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-sm">
                <p className="text-[#6E5159] tabular-nums">
                  {items.reduce((s, i) => s + i.quantity, 0)} item(s) · Subtotal {formatPKR(subtotal)} · Delivery{' '}
                  {shipping === 0 ? 'Free' : formatPKR(shipping)}
                </p>
                <p className="text-lg font-semibold text-[#2C181E] tabular-nums mt-0.5">
                  Total: {formatPKR(total)}
                </p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 min-h-[46px] rounded-full bg-[#B83858] hover:bg-[#9B2C48] disabled:opacity-60 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {submitting ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
