import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  FREE_DELIVERY_THRESHOLD,
  PRODUCTS,
  STANDARD_SHIPPING_FEE,
  STORE_INFO,
} from '../data/products';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  AdminUserRecord,
  OrderStatus,
  Product,
  ProductVariant,
  SavedOrder,
  StoreSettings,
} from '../types/store';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  brandName: STORE_INFO.brandName,
  tagline: STORE_INFO.tagline,
  instagramHandle: STORE_INFO.instagramHandle,
  instagramUrl: STORE_INFO.instagramUrl,
  tiktokHandle: STORE_INFO.tiktokHandle,
  tiktokUrl: STORE_INFO.tiktokUrl,
  whatsappNumber: STORE_INFO.whatsappNumber,
  easypaisaTitle: STORE_INFO.easypaisaTitle,
  easypaisaNumber: STORE_INFO.easypaisaPlaceholder,
  freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
  standardShippingFee: STANDARD_SHIPPING_FEE,
  announcementText: 'Free nationwide delivery on orders over Rs. 5,000 · Easypaisa & Cash on Delivery',
};

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'Cherry Lip Oil',
    url: '/src/assets/images/product_cherry_lip_oil_1798626586271.jpg',
  },
  {
    label: 'Rose Glow Serum',
    url: '/src/assets/images/product_rose_glow_serum_1798626586998.jpg',
  },
  {
    label: 'Heart Blush Compact',
    url: '/src/assets/images/product_velvet_compact_1798626587237.jpg',
  },
  {
    label: 'Velour Satin Lipstick',
    url: '/src/assets/images/product_satin_lipstick_1798626587603.jpg',
  },
  {
    label: 'Rosewood Brush Roll',
    url: '/src/assets/images/product_brush_set_1798626587745.jpg',
  },
  {
    label: 'Vanity Edit Flat-Lay',
    url: '/src/assets/images/hero_kalos_editorial_1798626586103.jpg',
  },
];

function sanitizeId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

function toIsoString(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function sanitizeVariant(v: ProductVariant, idx: number): ProductVariant {
  const clean: ProductVariant = {
    id: sanitizeId(v.id || `variant-${idx + 1}`) || `variant-${idx + 1}`,
    label: v.label.trim().slice(0, 80) || `Option ${idx + 1}`,
    inStock: Boolean(v.inStock),
  };
  if (v.swatchHex && v.swatchHex.trim()) {
    clean.swatchHex = v.swatchHex.trim().slice(0, 20);
  }
  if (typeof v.priceDelta === 'number' && Number.isFinite(v.priceDelta) && v.priceDelta !== 0) {
    clean.priceDelta = Math.round(v.priceDelta);
  }
  return clean;
}

function buildProductPayload(product: Product, sortOrderFallback: number) {
  const id = sanitizeId(product.id || product.name);
  const base: Record<string, unknown> = {
    id,
    name: product.name.trim().slice(0, 120),
    category: product.category,
    categoryLabel: product.categoryLabel.trim().slice(0, 60),
    tagline: product.tagline.trim().slice(0, 160),
    description: product.description.trim().slice(0, 1200),
    price: Math.max(1, Math.min(500000, Math.round(Number(product.price) || 1))),
    image: product.image.trim().slice(0, 500),
    imageAlt: (product.imageAlt || product.name).trim().slice(0, 240),
    sizeLabel: (product.sizeLabel || 'Standard').trim().slice(0, 60),
    variants: product.variants.slice(0, 12).map(sanitizeVariant),
    highlights: product.highlights
      .map((h) => h.trim().slice(0, 240))
      .filter(Boolean)
      .slice(0, 10),
    howToUse: (product.howToUse || '').trim().slice(0, 600),
    ingredients: (product.ingredients || '').trim().slice(0, 800),
    rating: Math.max(0, Math.min(5, Number(product.rating) || 4.9)),
    reviewCount: Math.max(0, Math.min(100000, Math.round(Number(product.reviewCount) || 0))),
    active: product.active !== false,
    sortOrder: Math.max(0, Math.min(10000, Math.round(Number(product.sortOrder ?? sortOrderFallback)))),
  };
  if (product.tag && product.tag.trim()) {
    base.tag = product.tag.trim().slice(0, 40);
  }
  return base;
}

function mapProductDoc(docId: string, data: Record<string, unknown>): Product {
  return {
    id: (data.id as string) || docId,
    name: String(data.name ?? ''),
    category: (data.category as Product['category']) ?? 'makeup',
    categoryLabel: String(data.categoryLabel ?? 'Beauty'),
    tagline: String(data.tagline ?? ''),
    description: String(data.description ?? ''),
    price: Number(data.price ?? 0),
    image: String(data.image ?? ''),
    imageAlt: String(data.imageAlt ?? data.name ?? ''),
    tag: typeof data.tag === 'string' && data.tag ? data.tag : undefined,
    sizeLabel: String(data.sizeLabel ?? 'Standard'),
    variants: Array.isArray(data.variants) ? (data.variants as ProductVariant[]) : [],
    highlights: Array.isArray(data.highlights) ? (data.highlights as string[]) : [],
    howToUse: String(data.howToUse ?? ''),
    ingredients: String(data.ingredients ?? ''),
    rating: Number(data.rating ?? 4.9),
    reviewCount: Number(data.reviewCount ?? 0),
    active: data.active !== false,
    sortOrder: Number(data.sortOrder ?? 0),
  };
}

function mapOrderDoc(docId: string, data: Record<string, unknown>): SavedOrder {
  return {
    id: (data.id as string) || docId,
    ownerId: String(data.ownerId ?? 'guest'),
    createdAt: toIsoString(data.createdAt),
    items: Array.isArray(data.items) ? (data.items as SavedOrder['items']) : [],
    subtotal: Number(data.subtotal ?? 0),
    shipping: Number(data.shipping ?? 0),
    total: Number(data.total ?? 0),
    paymentMethod: data.paymentMethod === 'cod' ? 'cod' : 'easypaisa',
    status: String(data.status ?? 'Pending Confirmation'),
    customer: {
      fullName: String(data.customerName ?? ''),
      phone: String(data.customerPhone ?? ''),
      city: String(data.customerCity ?? ''),
      address: String(data.customerAddress ?? ''),
      postalCode: typeof data.customerPostalCode === 'string' ? data.customerPostalCode : undefined,
      notes: typeof data.customerNotes === 'string' ? data.customerNotes : undefined,
      trxId: typeof data.trxId === 'string' ? data.trxId : undefined,
    },
  };
}

// ---------- Public Storefront Reads ----------

export async function fetchActiveProducts(): Promise<Product[]> {
  try {
    const q = query(
      collection(db, 'products'),
      where('active', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs
      .map((d) => mapProductDoc(d.id, d.data()))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    console.warn('Could not load remote catalog, using defaults:', error);
    return [];
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      brandName: String(d.brandName ?? DEFAULT_STORE_SETTINGS.brandName),
      tagline: String(d.tagline ?? DEFAULT_STORE_SETTINGS.tagline),
      instagramHandle: String(d.instagramHandle ?? DEFAULT_STORE_SETTINGS.instagramHandle),
      instagramUrl: String(d.instagramUrl ?? DEFAULT_STORE_SETTINGS.instagramUrl),
      tiktokHandle: String(d.tiktokHandle ?? DEFAULT_STORE_SETTINGS.tiktokHandle),
      tiktokUrl: String(d.tiktokUrl ?? DEFAULT_STORE_SETTINGS.tiktokUrl),
      whatsappNumber: String(d.whatsappNumber ?? DEFAULT_STORE_SETTINGS.whatsappNumber),
      easypaisaTitle: String(d.easypaisaTitle ?? DEFAULT_STORE_SETTINGS.easypaisaTitle),
      easypaisaNumber: String(d.easypaisaNumber ?? DEFAULT_STORE_SETTINGS.easypaisaNumber),
      freeDeliveryThreshold: Number(
        d.freeDeliveryThreshold ?? DEFAULT_STORE_SETTINGS.freeDeliveryThreshold
      ),
      standardShippingFee: Number(
        d.standardShippingFee ?? DEFAULT_STORE_SETTINGS.standardShippingFee
      ),
      announcementText: String(
        d.announcementText ?? DEFAULT_STORE_SETTINGS.announcementText
      ),
    };
  } catch (error) {
    console.warn('Could not load remote store settings, using defaults:', error);
    return null;
  }
}

// ---------- Order Creation (Storefront) ----------

export async function createOrderInFirestore(
  order: SavedOrder,
  ownerUid: string | null
): Promise<void> {
  const path = 'orders';
  const orderId = sanitizeId(order.id);
  const status: OrderStatus =
    order.paymentMethod === 'easypaisa' ? 'Verifying Easypaisa' : 'Pending Confirmation';

  const payload: Record<string, unknown> = {
    id: orderId,
    ownerId: ownerUid ?? 'guest',
    items: order.items.slice(0, 25).map((item) => ({
      key: item.key,
      productId: item.productId,
      variantId: item.variantId,
      name: item.name.slice(0, 140),
      variantLabel: item.variantLabel.slice(0, 80),
      swatchHex: item.swatchHex ?? '',
      unitPrice: Math.max(1, Math.round(item.unitPrice)),
      quantity: Math.max(1, Math.min(99, Math.round(item.quantity))),
      image: item.image.slice(0, 500),
    })),
    subtotal: Math.round(order.subtotal),
    shipping: Math.round(order.shipping),
    total: Math.round(order.subtotal) + Math.round(order.shipping),
    paymentMethod: order.paymentMethod,
    customerName: order.customer.fullName.trim().slice(0, 120),
    customerPhone: order.customer.phone.trim().slice(0, 30),
    customerCity: order.customer.city.trim().slice(0, 80),
    customerAddress: order.customer.address.trim().slice(0, 300),
    status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (order.customer.postalCode?.trim()) {
    payload.customerPostalCode = order.customer.postalCode.trim().slice(0, 20);
  }
  if (order.customer.notes?.trim()) {
    payload.customerNotes = order.customer.notes.trim().slice(0, 500);
  }
  if (order.customer.trxId?.trim()) {
    payload.trxId = order.customer.trxId.trim().slice(0, 80);
  }

  try {
    await setDoc(doc(db, path, orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${orderId}`);
  }
}

// ---------- Admin Operations ----------

export async function seedStarterCatalogAndSettings(): Promise<void> {
  const batch = writeBatch(db);
  PRODUCTS.forEach((product, idx) => {
    const ref = doc(db, 'products', product.id);
    batch.set(ref, {
      ...buildProductPayload(product, idx),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  const settingsRef = doc(db, 'settings', 'store');
  batch.set(settingsRef, {
    ...DEFAULT_STORE_SETTINGS,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  try {
    const q = query(collection(db, 'products'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapProductDoc(d.id, d.data()))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }
}

export async function createProductAdmin(product: Product, sortOrder: number): Promise<Product> {
  const id = sanitizeId(product.id || product.name);
  const payload = {
    ...buildProductPayload({ ...product, id }, sortOrder),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'products', id), payload);
    return { ...product, id, sortOrder };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `products/${id}`);
  }
}

export async function updateProductAdmin(product: Product, sortOrder: number): Promise<void> {
  const id = sanitizeId(product.id);
  const payload = buildProductPayload(product, sortOrder);
  // Keep immutable id and createdAt out of update payload
  delete payload.id;
  try {
    await updateDoc(doc(db, 'products', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `products/${id}`);
  }
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function fetchAllOrdersAdmin(): Promise<SavedOrder[]> {
  try {
    const q = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapOrderDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function updateOrderStatusAdmin(
  orderId: string,
  status: OrderStatus,
  trxId?: string,
  customerNotes?: string
): Promise<void> {
  const updatePayload: Record<string, unknown> = {
    status,
    updatedAt: serverTimestamp(),
  };
  if (typeof trxId === 'string') {
    updatePayload.trxId = trxId.trim().slice(0, 80);
  }
  if (typeof customerNotes === 'string') {
    updatePayload.customerNotes = customerNotes.trim().slice(0, 500);
  }
  try {
    await updateDoc(doc(db, 'orders', orderId), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function deleteOrderAdmin(orderId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
  }
}

export async function saveStoreSettingsAdmin(settings: StoreSettings): Promise<void> {
  const cleanWhatsapp = settings.whatsappNumber.replace(/\D/g, '').slice(0, 20);
  const payload = {
    brandName: settings.brandName.trim().slice(0, 80),
    tagline: settings.tagline.trim().slice(0, 160),
    instagramHandle: settings.instagramHandle.trim().slice(0, 60),
    instagramUrl: settings.instagramUrl.trim().slice(0, 240),
    tiktokHandle: settings.tiktokHandle.trim().slice(0, 60),
    tiktokUrl: settings.tiktokUrl.trim().slice(0, 240),
    whatsappNumber: cleanWhatsapp.length >= 8 ? cleanWhatsapp : '923000000000',
    easypaisaTitle: settings.easypaisaTitle.trim().slice(0, 100),
    easypaisaNumber: settings.easypaisaNumber.trim().slice(0, 25),
    freeDeliveryThreshold: Math.max(0, Math.min(200000, Math.round(Number(settings.freeDeliveryThreshold) || 0))),
    standardShippingFee: Math.max(0, Math.min(10000, Math.round(Number(settings.standardShippingFee) || 0))),
    announcementText: settings.announcementText.trim().slice(0, 200),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'store'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/store');
  }
}

export async function fetchAdminsList(): Promise<AdminUserRecord[]> {
  try {
    const q = query(collection(db, 'admins'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid ?? d.id),
        email: String(data.email ?? ''),
        role: 'admin' as const,
        note: String(data.note ?? ''),
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function addAdminMember(uid: string, email: string, note: string): Promise<void> {
  const cleanUid = uid.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error('Admin UID must contain only letters, numbers, dashes, or underscores.');
  }
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: email.trim().slice(0, 160),
      role: 'admin',
      note: note.trim().slice(0, 120),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${cleanUid}`);
  }
}

export async function removeAdminMember(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}
