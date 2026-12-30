import { useState } from 'react';
import { X } from 'lucide-react';
import {
  CourierId,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  ProductFormInput,
  SizeOption,
  StoreSettings,
} from '../types/store';
import { STUDIO_IMAGE_PRESETS } from '../data/seed';
import { validateProductForm } from '../utils/commerce';
import { SafeImage } from './SafeImage';
import { AdminLayout, AdminSection } from './admin/AdminLayout';
import { AdminOverview } from './admin/AdminOverview';
import { AdminProducts } from './admin/AdminProducts';
import { AdminOrders } from './admin/AdminOrders';
import { AdminShipping } from './admin/AdminShipping';
import { AdminCustomers } from './admin/AdminCustomers';
import { AdminSettings } from './admin/AdminSettings';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  settings: StoreSettings;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onAdvanceOrderStatus: (orderId: string) => void;
  onSaveSettings: (next: StoreSettings) => void;
  onResetDemoData: () => void;
  onReturnToStore: () => void;
}

const EDITABLE_CATEGORIES: Array<Exclude<ProductCategory, ProductCategory.ALL>> = [
  ProductCategory.MODERN,
  ProductCategory.KUTUBARU,
  ProductCategory.BRIDAL,
  ProductCategory.BROKAT,
  ProductCategory.ENCIM,
];

const ALL_SIZES: SizeOption[] = ['S', 'M', 'L', 'XL'];

const EMPTY_FORM: ProductFormInput = {
  name: '',
  sku: '',
  category: ProductCategory.MODERN,
  price: '',
  compareAtPrice: '',
  stock: '',
  sizes: ['S', 'M', 'L', 'XL'],
  colorName: 'Hijau Zamrud',
  colorHex: '#1B4D3E',
  fabric: '',
  careNote: 'Cuci kering (dry clean) saja.',
  description: '',
  imageUrl: STUDIO_IMAGE_PRESETS[0].url,
  badge: '',
  featured: false,
};

function productToFormInput(product: Product): ProductFormInput {
  return {
    name: product.name,
    sku: product.sku,
    category: product.category,
    price: String(product.price),
    compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
    stock: String(product.stock),
    sizes: [...product.sizes],
    colorName: product.colorName,
    colorHex: product.colorHex,
    fabric: product.fabric,
    careNote: product.careNote,
    description: product.description,
    imageUrl: product.imageUrl,
    badge: product.badge ?? '',
    featured: Boolean(product.featured),
  };
}

export function AdminDashboard({
  products,
  orders,
  settings,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onAdvanceOrderStatus,
  onSaveSettings,
  onResetDemoData,
  onReturnToStore,
}: AdminDashboardProps) {
  const [section, setSection] = useState<AdminSection>('overview');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Add / Edit Product Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [formInput, setFormInput] = useState<ProductFormInput>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const pendingCount = orders.filter((o) => o.status === OrderStatus.PENDING_PAYMENT).length;
  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  const openAddModal = () => {
    setEditingProductId(null);
    setFormInput({
      ...EMPTY_FORM,
      sku: `SS-PRD-${String(products.length + 1).padStart(3, '0')}`,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProductId(product.id);
    setFormInput(productToFormInput(product));
    setFormErrors({});
    setModalOpen(true);
  };

  const handleDuplicate = (product: Product) => {
    const clone: Product = {
      ...product,
      id: `kb-${Date.now()}`,
      sku: `${product.sku}-COPY`,
      name: `${product.name} (Salinan)`,
      createdAt: new Date().toISOString(),
    };
    onAddProduct(clone);
  };

  const handleAdjustStock = (productId: string, delta: number) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;
    const nextStock = Math.max(0, target.stock + delta);
    onUpdateProduct({ ...target, stock: nextStock });
  };

  const handleToggleFeatured = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;
    onUpdateProduct({ ...target, featured: !target.featured });
  };

  const handleToggleCourier = (courierId: CourierId) => {
    onSaveSettings({
      ...settings,
      enabledCouriers: {
        ...settings.enabledCouriers,
        [courierId]: !settings.enabledCouriers[courierId],
      },
    });
  };

  const handleOpenOrderDetail = (orderId: string) => {
    setSelectedOrderId(orderId);
    setSection('orders');
  };

  const toggleSize = (size: SizeOption) => {
    setFormInput((prev) => {
      const exists = prev.sizes.includes(size);
      const nextSizes = exists
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size];
      return { ...prev, sizes: nextSizes };
    });
    if (formErrors.sizes) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next.sizes;
        return next;
      });
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateProductForm(formInput);
    if (Object.keys(validation).length > 0) {
      setFormErrors(validation);
      return;
    }

    const existing = editingProductId
      ? products.find((p) => p.id === editingProductId)
      : undefined;

    const payload: Product = {
      id: existing ? existing.id : `kb-${Date.now()}`,
      sku: formInput.sku.trim().toUpperCase(),
      name: formInput.name.trim(),
      category: formInput.category,
      price: Math.round(Number(formInput.price)),
      compareAtPrice: formInput.compareAtPrice.trim()
        ? Math.round(Number(formInput.compareAtPrice))
        : undefined,
      stock: Number(formInput.stock),
      sizes: ALL_SIZES.filter((s) => formInput.sizes.includes(s)),
      colorName: formInput.colorName.trim() || 'Natural',
      colorHex: formInput.colorHex || '#1B4D3E',
      fabric: formInput.fabric.trim(),
      careNote: formInput.careNote.trim() || 'Cuci kering (dry clean) saja.',
      description: formInput.description.trim(),
      imageUrl: formInput.imageUrl.trim(),
      badge: formInput.badge.trim() || undefined,
      featured: formInput.featured,
      createdAt: existing ? existing.createdAt : new Date().toISOString(),
    };

    if (existing) {
      onUpdateProduct(payload);
    } else {
      onAddProduct(payload);
    }
    setModalOpen(false);
  };

  return (
    <AdminLayout
      storeName={settings.storeName}
      activeSection={section}
      productCount={products.length}
      orderCount={orders.length}
      pendingCount={pendingCount}
      lowStockCount={lowStockCount}
      onSelectSection={setSection}
      onReturnToStore={onReturnToStore}
      onQuickAddProduct={openAddModal}
    >
      {section === 'overview' && (
        <AdminOverview
          products={products}
          orders={orders}
          onQuickRestock={handleAdjustStock}
          onNavigateSection={setSection}
          onOpenOrderDetail={handleOpenOrderDetail}
        />
      )}

      {section === 'products' && (
        <AdminProducts
          products={products}
          onAddNew={openAddModal}
          onEdit={openEditModal}
          onDuplicate={handleDuplicate}
          onDelete={onDeleteProduct}
          onAdjustStock={handleAdjustStock}
          onToggleFeatured={handleToggleFeatured}
        />
      )}

      {section === 'orders' && (
        <AdminOrders
          orders={orders}
          selectedOrderId={selectedOrderId}
          onSelectOrderId={setSelectedOrderId}
          onAdvanceStatus={onAdvanceOrderStatus}
        />
      )}

      {section === 'shipping' && (
        <AdminShipping
          orders={orders}
          settings={settings}
          onToggleCourier={handleToggleCourier}
          onAdvanceOrderStatus={onAdvanceOrderStatus}
          onOpenOrderDetail={handleOpenOrderDetail}
        />
      )}

      {section === 'customers' && (
        <AdminCustomers orders={orders} onOpenOrderDetail={handleOpenOrderDetail} />
      )}

      {section === 'settings' && (
        <AdminSettings
          settings={settings}
          products={products}
          orders={orders}
          onSaveSettings={onSaveSettings}
          onResetDemoData={onResetDemoData}
        />
      )}

      {/* Standalone Slate & Indigo Add/Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-product-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-md p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <h2
                  id="admin-product-modal-title"
                  className="text-lg font-bold text-slate-900"
                >
                  {editingProductId ? 'Ubah Produk Kebaya' : 'Tambah Produk Baru'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Lengkapi informasi produk agar langsung tayang di katalog storefront.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup formulir produk"
                className="w-9 h-9 inline-flex items-center justify-center text-slate-500 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} noValidate className="mt-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prod-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Produk *
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    value={formInput.name}
                    onChange={(e) => setFormInput({ ...formInput, name: e.target.value })}
                    placeholder="Contoh: Kebaya Kartini Sutra"
                    className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white ${
                      formErrors.name ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="prod-sku" className="block text-xs font-semibold text-slate-700 mb-1">
                    Kode SKU *
                  </label>
                  <input
                    id="prod-sku"
                    type="text"
                    value={formInput.sku}
                    onChange={(e) => setFormInput({ ...formInput, sku: e.target.value })}
                    placeholder="SS-KTB-007"
                    className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-md font-mono focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white ${
                      formErrors.sku ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.sku && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.sku}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="prod-category" className="block text-xs font-semibold text-slate-700 mb-1">
                    Kategori *
                  </label>
                  <select
                    id="prod-category"
                    value={formInput.category}
                    onChange={(e) =>
                      setFormInput({
                        ...formInput,
                        category: e.target.value as Exclude<ProductCategory, ProductCategory.ALL>,
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                  >
                    {EDITABLE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="prod-stock" className="block text-xs font-semibold text-slate-700 mb-1">
                    Stok (potong) *
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min={0}
                    step={1}
                    value={formInput.stock}
                    onChange={(e) => setFormInput({ ...formInput, stock: e.target.value })}
                    placeholder="10"
                    className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-md font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white ${
                      formErrors.stock ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.stock && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.stock}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="prod-price" className="block text-xs font-semibold text-slate-700 mb-1">
                    Harga Jual (Rp) *
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    min={1000}
                    value={formInput.price}
                    onChange={(e) => setFormInput({ ...formInput, price: e.target.value })}
                    placeholder="950000"
                    className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-md font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white ${
                      formErrors.price ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.price && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.price}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="prod-compare" className="block text-xs font-semibold text-slate-700 mb-1">
                    Harga Coret (Opsional)
                  </label>
                  <input
                    id="prod-compare"
                    type="number"
                    min={0}
                    value={formInput.compareAtPrice}
                    onChange={(e) => setFormInput({ ...formInput, compareAtPrice: e.target.value })}
                    placeholder="1200000"
                    className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-md font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white ${
                      formErrors.compareAtPrice ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.compareAtPrice && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.compareAtPrice}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="prod-color" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Warna
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="prod-color"
                      type="text"
                      value={formInput.colorName}
                      onChange={(e) => setFormInput({ ...formInput, colorName: e.target.value })}
                      className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
                    />
                    <input
                      type="color"
                      aria-label="Pilih kode warna"
                      value={formInput.colorHex}
                      onChange={(e) => setFormInput({ ...formInput, colorHex: e.target.value })}
                      className="w-10 h-9 border border-slate-200 rounded-md cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="prod-fabric" className="block text-xs font-semibold text-slate-700 mb-1">
                    Bahan Utama *
                  </label>
                  <input
                    id="prod-fabric"
                    type="text"
                    value={formInput.fabric}
                    onChange={(e) => setFormInput({ ...formInput, fabric: e.target.value })}
                    placeholder="Contoh: Organza Sutra & Brokat"
                    className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white ${
                      formErrors.fabric ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.fabric && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.fabric}</p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-2">
                  Ukuran Tersedia *
                </span>
                <div className="flex flex-wrap gap-2">
                  {ALL_SIZES.map((size) => {
                    const checked = formInput.sizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        aria-pressed={checked}
                        className={`px-4 py-2 text-xs font-semibold border rounded-xl cursor-pointer ${
                          checked
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                {formErrors.sizes && (
                  <p className="mt-1 text-xs text-rose-600">{formErrors.sizes}</p>
                )}
              </div>

              <div>
                <label htmlFor="prod-image" className="block text-xs font-semibold text-slate-700 mb-2">
                  Foto Katalog (Pilih Studio atau Masukkan URL) *
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
                  {STUDIO_IMAGE_PRESETS.map((preset) => {
                    const selected = formInput.imageUrl === preset.url;
                    return (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setFormInput({ ...formInput, imageUrl: preset.url })}
                        aria-label={`Gunakan foto ${preset.label}`}
                        className={`aspect-[3/4] overflow-hidden border-2 rounded-xl transition-colors cursor-pointer ${
                          selected ? 'border-orange-600' : 'border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <SafeImage
                          src={preset.url}
                          alt={preset.label}
                          className="w-full h-full object-cover object-top"
                          fallbackLabel={preset.label}
                        />
                      </button>
                    );
                  })}
                </div>
                <input
                  id="prod-image"
                  type="text"
                  value={formInput.imageUrl}
                  onChange={(e) => setFormInput({ ...formInput, imageUrl: e.target.value })}
                  className={`w-full px-3 py-2 text-xs font-mono bg-slate-50 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white ${
                    formErrors.imageUrl ? 'border-rose-500' : 'border-slate-200'
                  }`}
                />
                {formErrors.imageUrl && (
                  <p className="mt-1 text-xs text-rose-600">{formErrors.imageUrl}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prod-care" className="block text-xs font-semibold text-slate-700 mb-1">
                    Petunjuk Perawatan
                  </label>
                  <input
                    id="prod-care"
                    type="text"
                    value={formInput.careNote}
                    onChange={(e) => setFormInput({ ...formInput, careNote: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="prod-badge" className="block text-xs font-semibold text-slate-700 mb-1">
                    Label Singkat (Opsional)
                  </label>
                  <input
                    id="prod-badge"
                    type="text"
                    value={formInput.badge}
                    onChange={(e) => setFormInput({ ...formInput, badge: e.target.value })}
                    placeholder="Contoh: Koleksi Baru"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prod-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Produk *
                </label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  value={formInput.description}
                  onChange={(e) => setFormInput({ ...formInput, description: e.target.value })}
                  placeholder="Jelaskan potongan, detail bordir, dan kecocokan acara."
                  className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white ${
                    formErrors.description ? 'border-rose-500' : 'border-slate-200'
                  }`}
                />
                {formErrors.description && (
                  <p className="mt-1 text-xs text-rose-600">{formErrors.description}</p>
                )}
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formInput.featured}
                  onChange={(e) => setFormInput({ ...formInput, featured: e.target.checked })}
                  className="accent-orange-700"
                />
                <span>Tampilkan sebagai produk unggulan di storefront</span>
              </label>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 rounded-xl cursor-pointer"
                >
                  {editingProductId ? 'Simpan Perubahan' : 'Tambahkan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
