export type ProductCategory = 'all' | 'makeup' | 'skincare' | 'tools' | 'sets';

export const ORDER_STATUSES = [
  'Pending Confirmation',
  'Verifying Easypaisa',
  'Confirmed',
  'Packed',
  'Dispatched',
  'Delivered',
  'Cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface ProductVariant {
  id: string;
  label: string;
  swatchHex?: string;
  priceDelta?: number;
  inStock: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  tagline: string;
  description: string;
  price: number;
  image: string;
  imageAlt: string;
  tag?: string;
  sizeLabel: string;
  variants: ProductVariant[];
  highlights: string[];
  howToUse: string;
  ingredients: string;
  rating: number;
  reviewCount: number;
  active?: boolean;
  sortOrder?: number;
}

export interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  swatchHex?: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

export type PaymentMethod = 'easypaisa' | 'cod';

export interface CustomerDetails {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  postalCode?: string;
  notes?: string;
  trxId?: string;
}

export interface SavedOrder {
  id: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: PaymentMethod;
  customer: CustomerDetails;
  status: string;
  ownerId?: string;
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  instagramHandle: string;
  instagramUrl: string;
  tiktokHandle: string;
  tiktokUrl: string;
  whatsappNumber: string;
  easypaisaTitle: string;
  easypaisaNumber: string;
  freeDeliveryThreshold: number;
  standardShippingFee: number;
  announcementText: string;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  role: 'admin';
  note: string;
  createdAt: string;
}

export interface ToastMessage {
  id: number;
  text: string;
  kind?: 'default' | 'success';
}
