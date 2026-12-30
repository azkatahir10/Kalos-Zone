import { Heart, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminPortal } from './components/admin/AdminPortal';
import { BagDrawer } from './components/BagDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { useAuth } from './components/FirebaseProvider';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { OrdersDrawer } from './components/OrdersDrawer';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { StorySection } from './components/StorySection';
import { Toast } from './components/Toast';
import { WishlistDrawer } from './components/WishlistDrawer';
import { CATEGORY_TABS, PRODUCTS } from './data/products';
import { useStoreState } from './hooks/useStoreState';
import {
  createOrderInFirestore,
  DEFAULT_STORE_SETTINGS,
  fetchActiveProducts,
  fetchStoreSettings,
} from './services/firestoreStore';
import {
  CustomerDetails,
  PaymentMethod,
  Product,
  ProductCategory,
  ProductVariant,
  SavedOrder,
  StoreSettings,
  ToastMessage,
} from './types/store';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export default function App() {
  const { user } = useAuth();
  const [view, setView] = useState<'store' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'store'
  );

  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);

  const loadStorefrontData = useCallback(async () => {
    const [remoteProducts, remoteSettings] = await Promise.all([
      fetchActiveProducts(),
      fetchStoreSettings(),
    ]);
    if (remoteProducts.length > 0) {
      setCatalogProducts(remoteProducts);
    }
    if (remoteSettings) {
      setStoreSettings(remoteSettings);
    }
  }, []);

  useEffect(() => {
    void loadStorefrontData();
  }, [loadStorefrontData]);

  useEffect(() => {
    const onHashChange = () => {
      setView(window.location.hash === '#admin' ? 'admin' : 'store');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openAdminPortal = () => {
    window.location.hash = 'admin';
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const exitAdminPortal = () => {
    window.location.hash = '';
    setView('store');
    void loadStorefrontData();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const {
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
  } = useStoreState(storeSettings.freeDeliveryThreshold, storeSettings.standardShippingFee);

  const [category, setCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeVariantId, setActiveVariantId] = useState<string | undefined>(undefined);
  const [bagOpen, setBagOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, kind: 'default' | 'success' = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, kind });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveProduct(null);
        setBagOpen(false);
        setWishlistOpen(false);
        setOrdersOpen(false);
        setCheckoutOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = catalogProducts.filter((product) => {
      const matchesCat = category === 'all' || product.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q) ||
        product.tagline.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.variants.some((v) => v.label.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [catalogProducts, category, searchQuery, sortBy]);

  const handleAddToBag = (product: Product, variant: ProductVariant, quantity = 1) => {
    addToCart(product, variant, quantity);
    showToast(`Added ${product.name} (${variant.label}) to your bag.`);
  };

  const handleToggleWishlist = (productId: string) => {
    const exists = wishlistIds.includes(productId);
    toggleWishlist(productId);
    const prod = catalogProducts.find((p) => p.id === productId);
    if (prod) {
      showToast(
        exists ? `Removed ${prod.name} from saved shades.` : `Saved ${prod.name} for later.`,
        'default'
      );
    }
  };

  const handlePlaceOrder = async (
    customer: CustomerDetails,
    paymentMethod: PaymentMethod
  ): Promise<SavedOrder> => {
    const order = placeOrder(customer, paymentMethod);
    try {
      await createOrderInFirestore(order, user?.uid ?? null);
    } catch (error) {
      console.error('Order sync warning:', error);
    }
    return order;
  };

  if (view === 'admin') {
    return (
      <>
        <AdminPortal
          settings={storeSettings}
          onExit={exitAdminPortal}
          onStorefrontDataChanged={loadStorefrontData}
          onToast={(msg) => showToast(msg, 'success')}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF8F8] text-[#2C181E]">
      <Header
        bagCount={bagCount}
        announcementText={storeSettings.announcementText}
        onOpenBag={() => setBagOpen(true)}
        onNavigateCategory={(cat) => setCategory(cat)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenAdmin={openAdminPortal}
      />

      <main className="flex-1">
        <Hero
          onShopNow={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}
          onHowToOrder={() =>
            document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' })
          }
        />

        {/* Featured Collection Catalog */}
        <section id="shop" className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-22">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-sm font-medium text-[#B83858]">Curated Collection</p>
              <h2 className="mt-1.5 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-semibold leading-tight tracking-[-0.02em] text-[#2C181E]">
                Beauty &amp; Glow Essentials
              </h2>
            </div>

            <div className="flex items-center gap-3 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full border border-[#DEC7CE] bg-white hover:bg-[#F5E9EC] text-sm font-medium text-[#2C181E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${wishlistIds.length > 0 ? 'text-[#B83858] fill-[#B83858]' : 'text-[#6E5159]'}`}
                  aria-hidden="true"
                />
                <span className="tabular-nums">Saved ({wishlistIds.length})</span>
              </button>
            </div>
          </div>

          {/* Interactive category filter, search & sort toolbar */}
          <div className="mt-8 pb-6 border-b border-[#E8D5DA] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter products by category"
              className="flex items-center gap-1.5 p-1 rounded-full bg-[#F5E9EC] overflow-x-auto max-w-full"
            >
              {CATEGORY_TABS.map((tab) => {
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(tab.id)}
                    className={`px-4 py-2 min-h-[38px] rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#2C181E] shadow-xs'
                        : 'text-[#6E5159] hover:text-[#2C181E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search
                  className="w-4 h-4 text-[#6E5159] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search lip oil, serum, shade..."
                  aria-label="Search beauty products"
                  className="w-full h-10 pl-10 pr-9 rounded-full border border-[#DEC7CE] bg-white text-sm text-[#2C181E] placeholder:text-[#8E7078] focus:outline-none focus:ring-2 focus:ring-[#B83858]/25 focus:border-[#B83858]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6E5159] hover:text-[#2C181E] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="h-10 px-4 rounded-full border border-[#DEC7CE] bg-white text-sm text-[#2C181E] focus:outline-none focus:ring-2 focus:ring-[#B83858]/25 focus:border-[#B83858] cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-display text-xl font-semibold text-[#2C181E]">
                No matches found
              </p>
              <p className="mt-2 text-sm text-[#6E5159]">
                Try clearing your search or exploring another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setSearchQuery('');
                }}
                className="mt-5 px-5 py-2.5 rounded-full bg-[#B83858] hover:bg-[#9B2C48] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                View All Products
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 md:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onSelectProduct={(p, variantId) => {
                    setActiveProduct(p);
                    setActiveVariantId(variantId);
                  }}
                  onQuickAdd={(p, v) => handleAddToBag(p, v, 1)}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          )}
        </section>

        <StorySection
          settings={storeSettings}
          orderCount={orders.length}
          onOpenOrders={() => setOrdersOpen(true)}
        />
      </main>

      <Footer
        settings={storeSettings}
        onSelectCategory={(cat) => setCategory(cat)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenAdmin={openAdminPortal}
      />

      {/* Overlays & Drawers */}
      <ProductModal
        product={activeProduct}
        initialVariantId={activeVariantId}
        isWishlisted={activeProduct ? wishlistIds.includes(activeProduct.id) : false}
        whatsappNumber={storeSettings.whatsappNumber}
        onClose={() => setActiveProduct(null)}
        onAddToBag={handleAddToBag}
        onToggleWishlist={handleToggleWishlist}
      />

      <BagDrawer
        open={bagOpen}
        items={cart}
        subtotal={subtotal}
        shipping={shipping}
        total={total}
        freeDeliveryThreshold={storeSettings.freeDeliveryThreshold}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
        onProceedCheckout={() => {
          setBagOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        subtotal={subtotal}
        shipping={shipping}
        total={total}
        settings={storeSettings}
        onClose={() => setCheckoutOpen(false)}
        onPlaceOrder={handlePlaceOrder}
        onToast={(msg) => showToast(msg, 'success')}
      />

      <WishlistDrawer
        open={wishlistOpen}
        products={catalogProducts}
        wishlistIds={wishlistIds}
        onClose={() => setWishlistOpen(false)}
        onToggleWishlist={handleToggleWishlist}
        onQuickAdd={(p, v) => handleAddToBag(p, v, 1)}
      />

      <OrdersDrawer
        open={ordersOpen}
        orders={orders}
        whatsappNumber={storeSettings.whatsappNumber}
        brandName={storeSettings.brandName}
        onClose={() => setOrdersOpen(false)}
        onToast={(msg) => showToast(msg, 'default')}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
