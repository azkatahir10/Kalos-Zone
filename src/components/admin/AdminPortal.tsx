import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Package,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { formatPKR } from '../../data/products';
import {
  addAdminMember,
  createProductAdmin,
  deleteOrderAdmin,
  deleteProductAdmin,
  fetchAdminsList,
  fetchAllOrdersAdmin,
  fetchAllProductsAdmin,
  removeAdminMember,
  saveStoreSettingsAdmin,
  seedStarterCatalogAndSettings,
  updateOrderStatusAdmin,
  updateProductAdmin,
} from '../../services/firestoreStore';
import {
  AdminUserRecord,
  OrderStatus,
  Product,
  SavedOrder,
  StoreSettings,
} from '../../types/store';
import { useAuth } from '../FirebaseProvider';
import { OrdersTab, statusColorClass } from './OrdersTab';
import { ProductsTab } from './ProductsTab';
import { SettingsTab } from './SettingsTab';
import { TeamTab } from './TeamTab';

type AdminTab = 'overview' | 'orders' | 'products' | 'settings' | 'team';

interface AdminPortalProps {
  settings: StoreSettings;
  onExit: () => void;
  onStorefrontDataChanged: () => void;
  onToast: (text: string) => void;
}

export function AdminPortal({
  settings,
  onExit,
  onStorefrontDataChanged,
  onToast,
}: AdminPortalProps) {
  const { user, authReady, isAdmin, adminCheckLoading, signInWithGoogle, signOut } = useAuth();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<SavedOrder[]>([]);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [authError, setAuthError] = useState('');

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [prods, ords, team] = await Promise.all([
        fetchAllProductsAdmin(),
        fetchAllOrdersAdmin(),
        fetchAdminsList(),
      ]);
      setProducts(prods);
      setOrders(ords);
      setAdmins(team);
    } catch (error) {
      console.error('Admin load error:', error);
      onToast('Some admin data could not be loaded. Check rules deployment.');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, onToast]);

  useEffect(() => {
    if (isAdmin) {
      void loadAll();
    }
  }, [isAdmin, loadAll]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign-in cancelled or blocked.');
    }
  };

  const handleSeedCatalog = async () => {
    setSeeding(true);
    try {
      await seedStarterCatalogAndSettings();
      await loadAll();
      onStorefrontDataChanged();
      onToast('Starter catalog and store settings published to Firestore.');
    } catch (error) {
      console.error(error);
      onToast('Could not publish starter catalog.');
    } finally {
      setSeeding(false);
    }
  };

  // ---------- Gate: Loading / Sign In / Unauthorized ----------
  if (!authReady || adminCheckLoading) {
    return (
      <div className="min-h-screen bg-[#FCF8F8] flex items-center justify-center p-6">
        <p className="text-sm text-[#6E5159]">Checking Kalos_Zone admin access...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FCF8F8] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#E8D5DA] p-8 space-y-6 text-center shadow-sm">
          <div>
            <p className="font-display text-2xl font-semibold text-[#2C181E]">Kalos_Zone</p>
            <p className="text-sm text-[#6E5159] mt-1">Admin Portal Sign-In</p>
          </div>
          <p className="text-sm text-[#6E5159] leading-relaxed">
            Sign in with your authorized Google account to manage orders, products, shade inventory, and Easypaisa store settings.
          </p>
          {authError && (
            <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2.5">
              {authError}
            </p>
          )}
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full h-11 rounded-full bg-[#B83858] hover:bg-[#9B2C48] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Sign in with Google
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full h-10 rounded-full border border-[#DEC7CE] text-[#2C181E] hover:bg-[#F5E9EC] text-sm font-medium transition-colors cursor-pointer"
            >
              Back to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FCF8F8] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#E8D5DA] p-8 space-y-5 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-[#F5E9EC] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6 text-[#B83858]" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#2C181E]">
              Access Restricted
            </h1>
            <p className="text-sm text-[#6E5159] mt-2 leading-relaxed">
              Signed in as <strong className="text-[#2C181E]">{user.email}</strong>, which is not authorized for the Kalos_Zone Admin Portal. Ask the store owner to add your UID under Admin Team.
            </p>
          </div>
          <div className="bg-[#FCF8F8] border border-[#E8D5DA] rounded-xl px-4 py-3 text-xs text-[#6E5159]">
            Your UID: <code className="text-[#2C181E] select-all break-all">{user.uid}</code>
          </div>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={signOut}
              className="w-full h-10 rounded-full bg-[#2C181E] text-white text-sm font-medium cursor-pointer"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full h-10 rounded-full border border-[#DEC7CE] text-[#2C181E] text-sm font-medium cursor-pointer"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Computed Real KPIs ----------
  const revenueTotal = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter(
    (o) => o.status === 'Pending Confirmation' || o.status === 'Verifying Easypaisa'
  ).length;
  const activeProducts = products.filter((p) => p.active !== false).length;
  const soldOutVariants = products.flatMap((p) =>
    p.variants.filter((v) => !v.inStock).map((v) => ({ product: p.name, label: v.label }))
  );

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
    { id: 'products', label: `Products (${products.length})`, icon: Package },
    { id: 'settings', label: 'Store Settings', icon: Settings },
    { id: 'team', label: 'Admin Team', icon: Users },
  ];

  const pageTitle: Record<AdminTab, string> = {
    overview: 'Overview',
    orders: 'Orders',
    products: 'Products & Inventory',
    settings: 'Store Settings',
    team: 'Admin Team',
  };

  return (
    <div className="min-h-screen bg-[#FCF8F8] text-[#2C181E] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-[248px] bg-white border-b lg:border-b-0 lg:border-r border-[#E8D5DA] flex flex-col shrink-0">
        <div className="px-6 py-5 border-b border-[#E8D5DA] flex items-center justify-between lg:block">
          <p className="font-display text-xl font-semibold text-[#2C181E]">Kalos_Zone</p>
          <p className="text-xs text-[#6E5159] mt-0.5">Store Admin</p>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#FBEBEF] text-[#B83858]'
                    : 'text-[#6E5159] hover:text-[#2C181E] hover:bg-[#FCF8F8]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block mt-auto p-4 border-t border-[#E8D5DA] space-y-2.5">
          <p className="text-xs text-[#6E5159] truncate" title={user.email ?? ''}>
            {user.email}
          </p>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#6E5159] hover:text-[#2C181E] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#E8D5DA] px-5 md:px-8 h-16 flex items-center justify-between gap-4">
          <p className="text-sm font-medium text-[#6E5159] truncate">
            <span>Admin</span>
            <span className="mx-2 text-[#C99CA8]">/</span>
            <span className="text-[#2C181E] font-semibold">{pageTitle[tab]}</span>
          </p>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={loadAll}
              disabled={loadingData}
              aria-label="Refresh store data"
              className="w-9 h-9 rounded-full border border-[#DEC7CE] bg-white hover:bg-[#F5E9EC] flex items-center justify-center text-[#2C181E] cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full border border-[#DEC7CE] bg-white hover:bg-[#F5E9EC] text-xs font-medium text-[#2C181E] whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View Storefront</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 md:p-8 max-w-[1240px] w-full space-y-6">
          {/* One-time starter catalog publisher */}
          {!loadingData && products.length === 0 && (
            <div className="bg-[#FBEBEF] border border-[#EABAC6] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-[#B83858] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#2C181E]">
                    Your Firestore catalog is empty
                  </p>
                  <p className="text-xs text-[#6E5159] mt-0.5">
                    Publish the 6 starter Kalos_Zone beauty products and default store settings so you can edit prices, stock, and WhatsApp details live.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedCatalog}
                className="px-5 h-10 rounded-full bg-[#B83858] hover:bg-[#9B2C48] disabled:opacity-60 text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                {seeding ? 'Publishing...' : 'Publish Starter Catalog'}
              </button>
            </div>
          )}

          {tab === 'overview' && (
            <div className="space-y-6">
              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-[#E8D5DA] p-5">
                  <p className="text-xs font-medium text-[#6E5159]">Total Orders</p>
                  <p className="mt-2 font-display text-3xl font-semibold text-[#2C181E] tabular-nums">
                    {orders.length}
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-[#E8D5DA] p-5">
                  <p className="text-xs font-medium text-[#6E5159]">Active Revenue</p>
                  <p className="mt-2 font-display text-3xl font-semibold text-[#2C181E] tabular-nums">
                    {formatPKR(revenueTotal)}
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-[#E8D5DA] p-5">
                  <p className="text-xs font-medium text-[#6E5159]">Needs Attention</p>
                  <p className="mt-2 font-display text-3xl font-semibold text-[#B83858] tabular-nums">
                    {pendingOrders}
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-[#E8D5DA] p-5">
                  <p className="text-xs font-medium text-[#6E5159]">Visible Products</p>
                  <p className="mt-2 font-display text-3xl font-semibold text-[#2C181E] tabular-nums">
                    {activeProducts}
                  </p>
                </div>
              </div>

              {/* Recent orders */}
              <div className="bg-white rounded-2xl border border-[#E8D5DA] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E8D5DA] flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#2C181E]">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="text-xs font-medium text-[#B83858] hover:underline cursor-pointer"
                  >
                    Manage All Orders
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="p-6 text-sm text-[#6E5159]">
                    No orders received yet. Place a test order from the storefront to see it appear here.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <tbody className="divide-y divide-[#F1E4E7]">
                        {orders.slice(0, 6).map((order) => (
                          <tr key={order.id} className="hover:bg-[#FCF8F8]">
                            <td className="py-3 px-6 font-semibold tabular-nums text-[#2C181E]">
                              {order.id}
                            </td>
                            <td className="py-3 px-4 text-[#2C181E]">
                              {order.customer.fullName}
                            </td>
                            <td className="py-3 px-4 text-[#6E5159]">{order.customer.city}</td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-block px-2.5 py-1 rounded-lg border text-xs font-medium ${statusColorClass(
                                  order.status
                                )}`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="py-3 px-6 text-right font-semibold tabular-nums text-[#2C181E]">
                              {formatPKR(order.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Sold-out alerts */}
              {soldOutVariants.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#E8D5DA] p-6 space-y-2.5">
                  <h2 className="text-sm font-semibold text-[#2C181E]">
                    Out-of-Stock Shades ({soldOutVariants.length})
                  </h2>
                  <p className="text-sm text-[#6E5159]">
                    {soldOutVariants
                      .map((item) => `${item.product} — ${item.label}`)
                      .join(' · ')}
                  </p>
                </div>
              )}
            </div>
          )}

          {tab === 'orders' && (
            <OrdersTab
              orders={orders}
              settings={settings}
              loading={loadingData}
              onUpdateStatus={async (id, status: OrderStatus, trxId?: string) => {
                await updateOrderStatusAdmin(id, status, trxId);
                await loadAll();
              }}
              onDeleteOrder={async (id) => {
                await deleteOrderAdmin(id);
                await loadAll();
              }}
              onToast={onToast}
            />
          )}

          {tab === 'products' && (
            <ProductsTab
              products={products}
              loading={loadingData}
              onCreateProduct={async (product) => {
                await createProductAdmin(product, products.length);
                await loadAll();
                onStorefrontDataChanged();
              }}
              onUpdateProduct={async (product) => {
                await updateProductAdmin(product, product.sortOrder ?? 0);
                await loadAll();
                onStorefrontDataChanged();
              }}
              onDeleteProduct={async (productId) => {
                await deleteProductAdmin(productId);
                await loadAll();
                onStorefrontDataChanged();
              }}
              onToast={onToast}
            />
          )}

          {tab === 'settings' && (
            <SettingsTab
              settings={settings}
              onSaveSettings={async (next) => {
                await saveStoreSettingsAdmin(next);
                onStorefrontDataChanged();
              }}
              onToast={onToast}
            />
          )}

          {tab === 'team' && (
            <TeamTab
              admins={admins}
              currentUserUid={user.uid}
              onAddAdmin={async (uid, email, note) => {
                await addAdminMember(uid, email, note);
                await loadAll();
              }}
              onRemoveAdmin={async (uid) => {
                await removeAdminMember(uid);
                await loadAll();
              }}
              onToast={onToast}
            />
          )}
        </main>
      </div>
    </div>
  );
}
