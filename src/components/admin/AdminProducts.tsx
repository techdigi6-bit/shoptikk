import { useMemo, useState } from 'react';
import { Copy, Minus, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { Product, ProductCategory } from '../../types/store';
import { formatRupiah } from '../../utils/commerce';
import { computeInventoryStats } from '../../utils/admin';
import { SafeImage } from '../SafeImage';

interface AdminProductsProps {
  products: Product[];
  onAddNew: () => void;
  onEdit: (product: Product) => void;
  onDuplicate: (product: Product) => void;
  onDelete: (productId: string) => void;
  onAdjustStock: (productId: string, delta: number) => void;
  onToggleFeatured: (productId: string) => void;
}

const EDITABLE_CATEGORIES: Array<Exclude<ProductCategory, ProductCategory.ALL>> = [
  ProductCategory.MODERN,
  ProductCategory.KUTUBARU,
  ProductCategory.BRIDAL,
  ProductCategory.BROKAT,
  ProductCategory.ENCIM,
];

type StockFilter = 'all' | 'in-stock' | 'low' | 'out';

export function AdminProducts({
  products,
  onAddNew,
  onEdit,
  onDuplicate,
  onDelete,
  onAdjustStock,
  onToggleFeatured,
}: AdminProductsProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const stats = useMemo(() => computeInventoryStats(products), [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = categoryFilter === 'Semua' || p.category === categoryFilter;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.colorName.toLowerCase().includes(q);
      const matchStock =
        stockFilter === 'all' ||
        (stockFilter === 'in-stock' && p.stock > 5) ||
        (stockFilter === 'low' && p.stock > 0 && p.stock <= 5) ||
        (stockFilter === 'out' && p.stock === 0);
      return matchCat && matchQ && matchStock;
    });
  }, [products, search, categoryFilter, stockFilter]);

  return (
    <div className="space-y-4">
      {/* Compact summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="bg-white border border-slate-200 rounded-md px-4 py-3 flex items-center justify-between">
          <span className="text-slate-500">Total Model</span>
          <span className="font-mono font-semibold text-slate-900 tabular-nums">{products.length}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-md px-4 py-3 flex items-center justify-between">
          <span className="text-slate-500">Total Unit Stok</span>
          <span className="font-mono font-semibold text-slate-900 tabular-nums">{stats.totalUnits}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-md px-4 py-3 flex items-center justify-between">
          <span className="text-slate-500">Unggulan</span>
          <span className="font-mono font-semibold text-orange-700 tabular-nums">{stats.featuredCount}</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-md px-4 py-3 flex items-center justify-between">
          <span className="text-slate-500">Harga Rata-Rata</span>
          <span className="font-mono font-semibold text-slate-900 tabular-nums">
            {formatRupiah(stats.averagePrice)}
          </span>
        </div>
      </div>

      {/* Main Table Panel */}
      <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
            <div className="relative flex-1 max-w-sm">
              <label htmlFor="admin-prod-search" className="sr-only">
                Cari produk
              </label>
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-prod-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, SKU, warna, atau bahan..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
              />
            </div>

            <select
              aria-label="Filter kategori produk"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="pl-3 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 cursor-pointer"
            >
              <option value="Semua">Semua Kategori</option>
              {EDITABLE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter status stok"
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as StockFilter)}
              className="pl-3 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 cursor-pointer"
            >
              <option value="all">Semua Stok</option>
              <option value="in-stock">Aman (&gt; 5)</option>
              <option value="low">Menipis (1–5)</option>
              <option value="out">Habis (0)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-orange-700 hover:bg-orange-800 rounded-xl cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk</span>
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 px-4 text-center text-sm text-slate-500">
            Tidak ada produk yang sesuai filter saat ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Produk</th>
                  <th className="py-2.5 px-4 font-semibold">SKU &amp; Kategori</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Harga</th>
                  <th className="py-2.5 px-4 font-semibold text-center">Kontrol Stok</th>
                  <th className="py-2.5 px-4 font-semibold">Status</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((product) => {
                  const isConfirming = confirmDeleteId === product.id;
                  const statusText =
                    product.stock === 0 ? 'Habis' : product.stock <= 5 ? 'Menipis' : 'Tersedia';
                  const statusColor =
                    product.stock === 0
                      ? 'text-rose-600'
                      : product.stock <= 5
                      ? 'text-amber-600'
                      : 'text-emerald-700';

                  return (
                    <tr key={product.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[230px]">
                          <div className="w-10 h-12 bg-slate-100 border border-slate-200 rounded-sm overflow-hidden shrink-0">
                            <SafeImage
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover object-top"
                              fallbackLabel={product.sku}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">{product.name}</p>
                            <p className="text-xs text-slate-500 truncate">
                              {product.colorName} · {product.sizes.join('/')}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="font-mono text-xs text-slate-800">{product.sku}</p>
                        <p className="text-xs text-slate-500">{product.category}</p>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {formatRupiah(product.price)}
                        </p>
                        {product.compareAtPrice && product.compareAtPrice > product.price && (
                          <p className="font-mono text-[11px] text-slate-400 line-through tabular-nums">
                            {formatRupiah(product.compareAtPrice)}
                          </p>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="inline-flex items-center border border-slate-200 rounded-xl overflow-hidden bg-white">
                          <button
                            type="button"
                            disabled={product.stock <= 0}
                            onClick={() => onAdjustStock(product.id, -1)}
                            aria-label={`Kurangi stok ${product.name}`}
                            className="w-7 h-7 inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:text-slate-300 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-9 text-center font-mono text-xs font-semibold tabular-nums text-slate-900">
                            {product.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAdjustStock(product.id, 1)}
                            aria-label={`Tambah stok ${product.name}`}
                            className="w-7 h-7 inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>

                      <td className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${statusColor}`}>
                        {statusText}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onDelete(product.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => onToggleFeatured(product.id)}
                              aria-label={
                                product.featured
                                  ? `Hapus ${product.name} dari unggulan`
                                  : `Jadikan ${product.name} unggulan`
                              }
                              className={`p-1.5 rounded-xl cursor-pointer ${
                                product.featured
                                  ? 'text-amber-500 hover:bg-amber-50'
                                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <Star className={`w-4 h-4 ${product.featured ? 'fill-current' : ''}`} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicate(product)}
                              aria-label={`Duplikat ${product.name}`}
                              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl cursor-pointer"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEdit(product)}
                              aria-label={`Ubah ${product.name}`}
                              className="p-1.5 text-slate-500 hover:text-orange-700 hover:bg-orange-50 rounded-xl cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              aria-label={`Hapus ${product.name}`}
                              className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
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
      </section>
    </div>
  );
}
