import { useCallback, useEffect, useState } from 'react';
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  STORE_INFO,
} from '../data/products';
import { CartItem, CustomerDetails, PaymentMethod, Product, ProductVariant, SavedOrder } from '../types/store';

const STORAGE_KEYS = {
  cart: 'kalos_zone_cart_v1',
  wishlist: 'kalos_zone_wishlist_v1',
  orders: 'kalos_zone_orders_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function buildOrderMessage(order: SavedOrder, brandName = STORE_INFO.brandName): string {
  const lines = [
    `Hello ${brandName}! I placed an order:`,
    `Order ID: ${order.id}`,
    '',
    'Items:',
    ...order.items.map(
      (item) =>
        `• ${item.name} (${item.variantLabel}) x${item.quantity} — Rs. ${(item.unitPrice * item.quantity).toLocaleString('en-PK')}`
    ),
    '',
    `Subtotal: Rs. ${order.subtotal.toLocaleString('en-PK')}`,
    `Delivery: ${order.shipping === 0 ? 'Free' : `Rs. ${order.shipping.toLocaleString('en-PK')}`}`,
    `Total: Rs. ${order.total.toLocaleString('en-PK')}`,
    `Payment: ${order.paymentMethod === 'easypaisa' ? 'Easypaisa Transfer' : 'Cash on Delivery (COD)'}`,
    order.customer.trxId ? `Easypaisa TRX ID: ${order.customer.trxId}` : '',
    '',
    `Name: ${order.customer.fullName}`,
    `Phone: ${order.customer.phone}`,
    `City: ${order.customer.city}`,
    `Address: ${order.customer.address}${order.customer.postalCode ? `, ${order.customer.postalCode}` : ''}`,
    order.customer.notes ? `Note: ${order.customer.notes}` : '',
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildWhatsAppUrl(
  message: string,
  whatsappNumber = STORE_INFO.whatsappNumber
): string {
  const digits = whatsappNumber.replace(/\D/g, '') || STORE_INFO.whatsappNumber;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function useStoreState(
  freeDeliveryThreshold = FREE_DELIVERY_THRESHOLD,
  standardShippingFee = STANDARD_SHIPPING_FEE
) {
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [orders, setOrders] = useState<SavedOrder[]>(() =>
    readStorage<SavedOrder[]>(STORAGE_KEYS.orders, [])
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const addToCart = useCallback(
    (product: Product, variant: ProductVariant, quantity = 1) => {
      const unitPrice = product.price + (variant.priceDelta ?? 0);
      const key = `${product.id}__${variant.id}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            variantId: variant.id,
            name: product.name,
            variantLabel: variant.label,
            swatchHex: variant.swatchHex,
            unitPrice,
            quantity,
            image: product.image,
          },
        ];
      });
    },
    []
  );

  const updateQuantity = useCallback((key: string, nextQty: number) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) => prev.map((item) => (item.key === key ? { ...item, quantity: nextQty } : item)));
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shipping = cart.length === 0 || subtotal >= freeDeliveryThreshold ? 0 : standardShippingFee;
  const total = subtotal + shipping;
  const bagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const placeOrder = useCallback(
    (customer: CustomerDetails, paymentMethod: PaymentMethod): SavedOrder => {
      const stamp = Date.now().toString().slice(-4);
      const orderNum = 1040 + orders.length;
      const order: SavedOrder = {
        id: `KZ-${orderNum}-${stamp}`,
        createdAt: new Date().toISOString(),
        items: cart,
        subtotal,
        shipping,
        total,
        paymentMethod,
        customer,
        status:
          paymentMethod === 'easypaisa' ? 'Verifying Easypaisa' : 'Pending Confirmation',
      };
      setOrders((prev) => [order, ...prev]);
      setCart([]);
      return order;
    },
    [cart, orders.length, shipping, subtotal, total]
  );

  return {
    cart,
    wishlistIds,
    orders,
    bagCount,
    subtotal,
    shipping,
    total,
    addToCart,
    updateQuantity,
    removeFromCart,
    toggleWishlist,
    placeOrder,
  };
}
