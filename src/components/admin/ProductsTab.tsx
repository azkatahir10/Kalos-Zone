import { Eye, EyeOff, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { formatPKR } from '../../data/products';
import { STUDIO_IMAGE_PRESETS } from '../../services/firestoreStore';
import { Product, ProductVariant } from '../../types/store';
import { BrandImage } from '../BrandImage';

interface ProductsTabProps {
  products: Product[];
  loading: boolean;
  onCreateProduct: (product: Product) => Promise<void>;
  onUpdateProduct: (product: Product) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onToast: (text: string) => void;
}

function emptyProduct(): Product {
  return {
    id: '',
    name: '',
    category: 'makeup',
    categoryLabel: 'Lip Care',
    tagline: '',
    description: '',
    price: 1650,
    image: STUDIO_IMAGE_PRESETS[0].url,
    imageAlt: '',
    tag: '',
    sizeLabel: 'Standard',
    variants: [
      { id: 'shade-1', label: 'Default Shade', swatchHex: '#B83858', inStock: true },
    ],
    highlights: ['100% authentic sealed retail batch'],
    howToUse: '',
    ingredients: '',
    rating: 4.9,
    reviewCount: 0,
    active: true,
    sortOrder: 10,
  };
}

export function ProductsTab({
  products,
  loading,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onToast,
}: ProductsTabProps) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [highlightsText, setHighlightsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
    );
  }, [products, search]);

  const openCreate = () => {
    const fresh = emptyProduct();
    fresh.sortOrder = products.length;
    setEditing(fresh);
    setHighlightsText(fresh.highlights.join('\n'));
    setIsCreating(true);
    setError('');
  };

  const openEdit = (product: Product) => {
    setEditing({
      ...product,
      variants: product.variants.map((v) => ({ ...v })),
    });
    setHighlightsText(product.highlights.join('\n'));
    setIsCreating(false);
    setError('');
  };

  const updateVariant = (idx: number, patch: Partial<ProductVariant>) => {
    if (!editing) return;
    const next = [...editing.variants];
    next[idx] = { ...next[idx], ...patch };
    setEditing({ ...editing, variants: next });
  };

  const addVariant = () => {
    if (!editing || editing.variants.length >= 12) return;
    setEditing({
      ...editing,
      variants: [
        ...editing.variants,
        {
          id: `shade-${editing.variants.length + 1}`,
          label: `Shade ${editing.variants.length + 1}`,
          swatchHex: '#C97B8D',
          inStock: true,
        },
      ],
    });
  };

  const removeVariant = (idx: number) => {
    if (!editing || editing.variants.length <= 1) return;
    setEditing({
      ...editing,
      variants: editing.variants.filter((_, i) => i !== idx),
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim() || !editing.tagline.trim() || !editing.description.trim()) {
      setError('Name, tagline, and description are required.');
      return;
    }
    if (editing.price <= 0) {
      setError('Price must be greater than zero.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const prepared: Product = {
        ...editing,
        id:
          editing.id.trim() ||
          editing.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, ''),
        imageAlt: editing.imageAlt.trim() || editing.name.trim(),
        highlights: highlightsText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 10),
        variants: editing.variants.map((v, i) => ({
          ...v,
          id:
            v.id.trim() ||
            v.label
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '') ||
            `var-${i + 1}`,
        })),
      };

      if (isCreating) {
        await onCreateProduct(prepared);
        onToast(`Created ${prepared.name}.`);
      } else {
        await onUpdateProduct(prepared);
        onToast(`Saved changes to ${prepared.name}.`);
      }
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async (product: Product) => {
    try {
      await onUpdateProduct({ ...product, active: product.active === false });
      onToast(
        product.active === false
          ? `${product.name} is now visible on storefront.`
          : `${product.name} hidden from storefront.`
      );
    } catch {
      onToast('Could not update visibility.');
    }
  };

  const handleDelete = async (productId: string) => {
    try {
      await onDeleteProduct(productId);
      setConfirmDeleteId(null);
      onToast('Product deleted.');
    } catch {
      onToast('Could not delete product.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-[#6E5159] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-[#DEC7CE] bg-white text-sm text-[#2C181E] focus:outline-none focus:ring-2 focus:ring-[#B83858]/25 focus:border-[#B83858]"
          />
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-5 h-10 rounded-full bg-[#B83858] hover:bg-[#9B2C48] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Product</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8D5DA] overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-14 rounded-lg bg-[#F5E9EC] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="font-display text-lg font-semibold text-[#2C181E]">
              No products in catalog
            </p>
            <p className="mt-1.5 text-sm text-[#6E5159]">
              Publish the starter catalog or add your first Kalos_Zone product.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8D5DA] bg-[#FCF8F8] text-xs font-semibold text-[#6E5159]">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Shades / Stock</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1E4E7]">
                {filtered.map((product) => {
                  const inStockCount = product.variants.filter((v) => v.inStock).length;
                  const visible = product.active !== false;
                  return (
                    <tr key={product.id} className="hover:bg-[#FCF8F8] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#F5E9EC] shrink-0">
                            <BrandImage
                              src={product.image}
                              alt={product.imageAlt}
                              fallbackLabel={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-[#2C181E]">{product.name}</p>
                            <p className="text-xs text-[#6E5159]">{product.sizeLabel}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#6E5159] whitespace-nowrap">
                        {product.categoryLabel}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap tabular-nums text-xs">
                        <span
                          className={
                            inStockCount === product.variants.length
                              ? 'text-emerald-700 font-medium'
                              : inStockCount === 0
                              ? 'text-rose-700 font-medium'
                              : 'text-amber-700 font-medium'
                          }
                        >
                          {inStockCount}/{product.variants.length} in stock
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleVisibility(product)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer ${
                            visible
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-[#F5E9EC] text-[#6E5159] border-[#DEC7CE]'
                          }`}
                        >
                          {visible ? (
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{visible ? 'Visible' : 'Hidden'}</span>
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#2C181E] tabular-nums whitespace-nowrap">
                        {formatPKR(product.price)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {confirmDeleteId === product.id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-xs text-[#6E5159] hover:text-[#2C181E] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(product.id)}
                              className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                            >
                              Confirm
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEdit(product)}
                              aria-label={`Edit ${product.name}`}
                              className="p-2 rounded-lg text-[#6E5159] hover:text-[#B83858] hover:bg-[#F5E9EC] cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              aria-label={`Delete ${product.name}`}
                              className="p-2 rounded-lg text-[#6E5159] hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="prod-editor-title"
        >
          <div
            className="absolute inset-0 bg-[#2C181E]/55 backdrop-blur-xs"
            onClick={() => setEditing(null)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSave}
            className="relative w-full max-w-[780px] max-h-[92vh] overflow-y-auto bg-[#FCF8F8] rounded-3xl shadow-2xl border border-[#E8D5DA] animate-modal-in"
          >
            <div className="sticky top-0 z-10 px-6 py-5 bg-[#FCF8F8] border-b border-[#E8D5DA] flex items-center justify-between">
              <h3 id="prod-editor-title" className="font-display text-xl font-semibold text-[#2C181E]">
                {isCreating ? 'Add New Product' : `Edit ${editing.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close editor"
                className="w-9 h-9 rounded-full hover:bg-[#F5E9EC] flex items-center justify-center text-[#2C181E] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {error && (
                <p className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#2C181E] mb-1">
                    Product Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2C181E] mb-1">
                    Price (PKR) *
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={editing.price}
                    onChange={(e) =>
                      setEditing({ ...editing, price: Number(e.target.value) || 0 })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] bg-white text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2C181E] mb-1">
                    Category
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        category: e.target.value as Product['category'],
                      })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] bg-white text-sm"
                  >
                    <option value="makeup">Makeup</option>
                    <option value="skincare">Skincare</option>
                    <option value="tools">Brushes &amp; Tools</option>
                    <option value="sets">Gift Sets</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2C181E] mb-1">
                    Category Display Label
                  </label>
                  <input
                    type="text"
                    value={editing.categoryLabel}
                    onChange={(e) =>
                      setEditing({ ...editing, categoryLabel: e.target.value })
                    }
                    placeholder="Lip Care, Skincare, Face..."
                    className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2C181E] mb-1">
                    Size Label
                  </label>
                  <input
                    type="text"
                    value={editing.sizeLabel}
                    onChange={(e) => setEditing({ ...editing, sizeLabel: e.target.value })}
                    placeholder="30 ml, 6.5 ml, 9 Brushes"
                    className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2C181E] mb-1">
                    Optional Tag (1 short label)
                  </label>
                  <input
                    type="text"
                    value={editing.tag ?? ''}
                    onChange={(e) => setEditing({ ...editing, tag: e.target.value })}
                    placeholder="Best Seller, Limited Run"
                    className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2C181E] mb-1">
                  Short Tagline *
                </label>
                <input
                  required
                  type="text"
                  value={editing.tagline}
                  onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2C181E] mb-1">
                  Full Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DEC7CE] bg-white text-sm"
                />
              </div>

              {/* Image URL + Studio presets */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#2C181E]">
                  Product Image URL (or pick a Kalos_Zone studio photo)
                </label>
                <input
                  type="text"
                  value={editing.image}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-[#DEC7CE] bg-white text-sm"
                />
                <div className="flex flex-wrap gap-2">
                  {STUDIO_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setEditing({ ...editing, image: preset.url })}
                      className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${
                        editing.image === preset.url
                          ? 'border-[#B83858] bg-[#FBEBEF] text-[#B83858] font-medium'
                          : 'border-[#DEC7CE] bg-white text-[#6E5159] hover:text-[#2C181E]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Variants / Shades Editor */}
              <div className="space-y-2.5 pt-3 border-t border-[#E8D5DA]">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#2C181E]">
                    Shades &amp; Size Options ({editing.variants.length}/12)
                  </p>
                  <button
                    type="button"
                    onClick={addVariant}
                    className="text-xs font-medium text-[#B83858] hover:underline cursor-pointer"
                  >
                    + Add Option
                  </button>
                </div>

                <div className="space-y-2">
                  {editing.variants.map((variant, idx) => (
                    <div
                      key={`${idx}-${variant.id}`}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-white border border-[#E8D5DA] rounded-xl p-2.5"
                    >
                      <input
                        type="color"
                        value={variant.swatchHex || '#B83858'}
                        onChange={(e) => updateVariant(idx, { swatchHex: e.target.value })}
                        title="Shade color swatch"
                        className="w-8 h-8 rounded-md border border-[#DEC7CE] cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={variant.label}
                        onChange={(e) => updateVariant(idx, { label: e.target.value })}
                        placeholder="Shade / size label"
                        className="flex-1 min-w-[120px] h-8 px-2.5 rounded-lg border border-[#DEC7CE] text-xs"
                      />
                      <input
                        type="number"
                        value={variant.priceDelta ?? 0}
                        onChange={(e) =>
                          updateVariant(idx, {
                            priceDelta: Number(e.target.value) || 0,
                          })
                        }
                        title="Extra PKR added to base price"
                        placeholder="+PKR"
                        className="w-20 h-8 px-2 rounded-lg border border-[#DEC7CE] text-xs tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => updateVariant(idx, { inStock: !variant.inStock })}
                        className={`px-2.5 h-8 rounded-lg text-xs font-medium border whitespace-nowrap cursor-pointer ${
                          variant.inStock
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        {variant.inStock ? 'In Stock' : 'Sold Out'}
                      </button>
                      {editing.variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVariant(idx)}
                          aria-label="Remove variant"
                          className="p-1.5 text-[#6E5159] hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#2C181E] mb-1">
                    Highlights (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={highlightsText}
                    onChange={(e) => setHighlightsText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DEC7CE] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2C181E] mb-1">
                    How to Apply
                  </label>
                  <textarea
                    rows={3}
                    value={editing.howToUse}
                    onChange={(e) => setEditing({ ...editing, howToUse: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DEC7CE] bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2C181E] mb-1">
                  Ingredients / Batch Details
                </label>
                <textarea
                  rows={2}
                  value={editing.ingredients}
                  onChange={(e) => setEditing({ ...editing, ingredients: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DEC7CE] bg-white text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8D5DA]">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-5 h-10 rounded-full border border-[#DEC7CE] bg-white text-sm font-medium text-[#2C181E] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 h-10 rounded-full bg-[#B83858] hover:bg-[#9B2C48] disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
                >
                  {saving ? 'Saving...' : isCreating ? 'Create Product' : 'Save Changes'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
