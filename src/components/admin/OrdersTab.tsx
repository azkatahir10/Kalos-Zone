import {
  Copy,
  MessageCircle,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatPKR } from '../../data/products';
import { buildOrderMessage, buildWhatsAppUrl } from '../../hooks/useStoreState';
import { ORDER_STATUSES, OrderStatus, SavedOrder, StoreSettings } from '../../types/store';

interface OrdersTabProps {
  orders: SavedOrder[];
  settings: StoreSettings;
  loading: boolean;
  onUpdateStatus: (orderId: string, status: OrderStatus, trxId?: string) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
  onToast: (text: string) => void;
}

export function statusColorClass(status: string): string {
  switch (status) {
    case 'Delivered':
    case 'Confirmed':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Pending Confirmation':
    case 'Verifying Easypaisa':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Packed':
    case 'Dispatched':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'Cancelled':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    default:
      return 'bg-[#F5E9EC] text-[#2C181E] border-[#E8D5DA]';
  }
}

export function OrdersTab({
  orders,
  settings,
  loading,
  onUpdateStatus,
  onDeleteOrder,
  onToast,
}: OrdersTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [trxDraft, setTrxDraft] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customer.fullName.toLowerCase().includes(q) ||
        o.customer.phone.toLowerCase().includes(q) ||
        o.customer.city.toLowerCase().includes(q) ||
        (o.customer.trxId ?? '').toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;

  const openOrder = (order: SavedOrder) => {
    setSelectedOrderId(order.id);
    setTrxDraft(order.customer.trxId ?? '');
    setConfirmDeleteId(null);
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus, trxId?: string) => {
    setBusyId(orderId);
    try {
      await onUpdateStatus(orderId, nextStatus, trxId);
      onToast(`Order ${orderId} updated to ${nextStatus}.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast(`${label} copied.`);
    } catch {
      onToast('Could not copy automatically.');
    }
  };

  const handleDelete = async (orderId: string) => {
    setBusyId(orderId);
    try {
      await onDeleteOrder(orderId);
      setConfirmDeleteId(null);
      if (selectedOrderId === orderId) setSelectedOrderId(null);
      onToast(`Order ${orderId} deleted.`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative w-full lg:w-80">
          <Search
            className="w-4 h-4 text-[#6E5159] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, name, phone, city..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-[#DEC7CE] bg-white text-sm text-[#2C181E] focus:outline-none focus:ring-2 focus:ring-[#B83858]/25 focus:border-[#B83858]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
          aria-label="Filter orders by status"
          className="h-10 px-4 rounded-xl border border-[#DEC7CE] bg-white text-sm text-[#2C181E] focus:outline-none focus:ring-2 focus:ring-[#B83858]/25 focus:border-[#B83858] cursor-pointer"
        >
          <option value="all">All Statuses ({orders.length})</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s} ({orders.filter((o) => o.status === s).length})
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E8D5DA] overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-11 rounded-lg bg-[#F5E9EC] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="font-display text-lg font-semibold text-[#2C181E]">
              {orders.length === 0 ? 'No customer orders yet' : 'No matching orders'}
            </p>
            <p className="mt-1.5 text-sm text-[#6E5159]">
              {orders.length === 0
                ? 'Orders placed on the Kalos_Zone storefront will appear here in real time.'
                : 'Try adjusting your search or status filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8D5DA] bg-[#FCF8F8] text-xs font-semibold text-[#6E5159]">
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1E4E7]">
                {filtered.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-[#FCF8F8] transition-colors"
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openOrder(order)}
                        className="font-semibold text-[#2C181E] hover:text-[#B83858] tabular-nums cursor-pointer"
                      >
                        {order.id}
                      </button>
                      <p className="text-xs text-[#6E5159] tabular-nums">
                        {new Date(order.createdAt).toLocaleDateString('en-PK', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#2C181E] whitespace-nowrap">
                        {order.customer.fullName}
                      </p>
                      <p className="text-xs text-[#6E5159] tabular-nums whitespace-nowrap">
                        {order.customer.phone}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-[#6E5159] whitespace-nowrap">
                      {order.customer.city}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs text-[#6E5159]">
                      {order.paymentMethod === 'easypaisa' ? 'Easypaisa' : 'COD'}
                      {order.customer.trxId ? (
                        <span className="block text-[#2C181E] tabular-nums">
                          TRX: {order.customer.trxId}
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        value={order.status}
                        disabled={busyId === order.id}
                        aria-label={`Change status for ${order.id}`}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className={`h-8 px-2.5 rounded-lg border text-xs font-medium cursor-pointer focus:outline-none ${statusColorClass(
                          order.status
                        )}`}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s} className="bg-white text-[#2C181E]">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#2C181E] tabular-nums whitespace-nowrap">
                      {formatPKR(order.total)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openOrder(order)}
                        className="text-xs font-medium text-[#B83858] hover:underline cursor-pointer"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slide-over Order Detail Panel */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-order-title"
        >
          <div
            className="absolute inset-0 bg-[#2C181E]/45 backdrop-blur-xs"
            onClick={() => setSelectedOrderId(null)}
            aria-hidden="true"
          />
          <aside className="relative w-full max-w-lg h-full bg-[#FCF8F8] shadow-2xl border-l border-[#E8D5DA] flex flex-col animate-drawer-in">
            <div className="px-6 py-5 bg-white border-b border-[#E8D5DA] flex items-center justify-between">
              <div>
                <h3
                  id="admin-order-title"
                  className="font-display text-xl font-semibold text-[#2C181E] tabular-nums"
                >
                  Order {selectedOrder.id}
                </h3>
                <p className="text-xs text-[#6E5159] mt-0.5">
                  {new Date(selectedOrder.createdAt).toLocaleString('en-PK')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Close order details"
                className="w-9 h-9 rounded-full hover:bg-[#F5E9EC] flex items-center justify-center text-[#2C181E] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Status & Easypaisa TRX */}
              <div className="bg-white rounded-2xl border border-[#E8D5DA] p-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6E5159] mb-1.5">
                    Fulfillment Status
                  </label>
                  <select
                    value={selectedOrder.status}
                    disabled={busyId === selectedOrder.id}
                    onChange={(e) =>
                      handleStatusChange(
                        selectedOrder.id,
                        e.target.value as OrderStatus,
                        trxDraft
                      )
                    }
                    className={`w-full h-10 px-3 rounded-xl border text-sm font-medium cursor-pointer ${statusColorClass(
                      selectedOrder.status
                    )}`}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s} className="bg-white text-[#2C181E]">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedOrder.paymentMethod === 'easypaisa' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#6E5159] mb-1.5">
                      Easypaisa Transaction ID
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={trxDraft}
                        onChange={(e) => setTrxDraft(e.target.value)}
                        placeholder="Add TRX ID after verifying"
                        className="flex-1 h-10 px-3 rounded-xl border border-[#DEC7CE] text-sm tabular-nums text-[#2C181E]"
                      />
                      <button
                        type="button"
                        disabled={busyId === selectedOrder.id}
                        onClick={() =>
                          handleStatusChange(
                            selectedOrder.id,
                            selectedOrder.status as OrderStatus,
                            trxDraft
                          )
                        }
                        className="px-4 h-10 rounded-xl bg-[#2C181E] hover:bg-[#4A2830] text-white text-xs font-medium cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Customer info */}
              <div className="bg-white rounded-2xl border border-[#E8D5DA] p-4 space-y-2 text-sm">
                <p className="text-xs font-semibold text-[#6E5159]">Customer &amp; Delivery</p>
                <p className="font-semibold text-[#2C181E]">{selectedOrder.customer.fullName}</p>
                <p className="text-[#6E5159] tabular-nums">{selectedOrder.customer.phone}</p>
                <p className="text-[#2C181E]">
                  {selectedOrder.customer.address}
                  {selectedOrder.customer.postalCode ? `, ${selectedOrder.customer.postalCode}` : ''}
                </p>
                <p className="text-[#6E5159]">{selectedOrder.customer.city}, Pakistan</p>
                {selectedOrder.customer.notes && (
                  <p className="pt-2 border-t border-[#F1E4E7] text-xs text-[#6E5159]">
                    Note: {selectedOrder.customer.notes}
                  </p>
                )}
              </div>

              {/* Line items */}
              <div className="bg-white rounded-2xl border border-[#E8D5DA] p-4 space-y-3">
                <p className="text-xs font-semibold text-[#6E5159]">Items</p>
                <ul className="divide-y divide-[#F1E4E7] text-sm">
                  {selectedOrder.items.map((item) => (
                    <li key={item.key} className="py-2.5 flex justify-between gap-3">
                      <div>
                        <p className="font-medium text-[#2C181E]">{item.name}</p>
                        <p className="text-xs text-[#6E5159]">
                          {item.variantLabel} × {item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold tabular-nums text-[#2C181E] whitespace-nowrap">
                        {formatPKR(item.unitPrice * item.quantity)}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="pt-3 border-t border-[#E8D5DA] space-y-1 text-sm">
                  <div className="flex justify-between text-[#6E5159]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatPKR(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#6E5159]">
                    <span>Delivery</span>
                    <span className="tabular-nums">
                      {selectedOrder.shipping === 0 ? 'Free' : formatPKR(selectedOrder.shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#2C181E] text-base pt-1">
                    <span>Total ({selectedOrder.paymentMethod === 'easypaisa' ? 'Easypaisa' : 'COD'})</span>
                    <span className="tabular-nums">{formatPKR(selectedOrder.total)}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${selectedOrder.customer.fullName}! Update for your Kalos_Zone order ${selectedOrder.id}: Status is now "${selectedOrder.status}". Thank you for shopping with us!`,
                    selectedOrder.customer.phone.replace(/\D/g, '').replace(/^0/, '92') ||
                      settings.whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[160px] h-10 rounded-full bg-[#B83858] hover:bg-[#9B2C48] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Message Customer</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      buildOrderMessage(selectedOrder, settings.brandName),
                      'Order summary'
                    )
                  }
                  className="flex-1 min-w-[140px] h-10 rounded-full border border-[#DEC7CE] bg-white hover:bg-[#F5E9EC] text-[#2C181E] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-[#B83858]" aria-hidden="true" />
                  <span>Copy Receipt</span>
                </button>
              </div>

              {/* Inline delete confirmation */}
              <div className="pt-4 border-t border-[#E8D5DA]">
                {confirmDeleteId === selectedOrder.id ? (
                  <div className="flex items-center justify-between gap-3 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
                    <p className="text-xs font-medium text-rose-900">
                      Permanently delete order {selectedOrder.id}?
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1.5 rounded-lg bg-white text-xs font-medium text-[#2C181E] border border-[#DEC7CE] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busyId === selectedOrder.id}
                        onClick={() => handleDelete(selectedOrder.id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-medium text-white cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedOrder.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete Order</span>
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
