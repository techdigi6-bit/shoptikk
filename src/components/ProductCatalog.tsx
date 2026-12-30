import { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { Product, ProductCategory } from '../types/store';
import { formatRupiah } from '../utils/commerce';
import { SafeImage } from './SafeImage';

interface ProductCatalogProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const CATEGORIES: ProductCategory[] = [
  ProductCategory.ALL,
  ProductCategory.MODERN,
  ProductCategory.KUTUBARU,
  ProductCategory.BRIDAL,
  ProductCategory.BROKAT,
  ProductCategory.ENCIM,
];

type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export function ProductCatalog({ products, onSelectProduct, onQuickAdd }: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>(ProductCategory.ALL);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('featured');

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchCategory =
        selectedCategory === ProductCategory.ALL || product.category === selectedCategory;
      const matchQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.fabric.toLowerCase().includes(query) ||
        product.colorName.toLowerCase().includes(query);
      return matchCategory && matchQuery;
    });

    const sorted = [...list];
    if (sortMode === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortMode === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortMode === 'newest') {
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } else {
      sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return sorted;
  }, [products, selectedCategory, searchQuery, sortMode]);

  const resetFilters = () => {
    setSelectedCategory(ProductCategory.ALL);
    setSearchQuery('');
    setSortMode('featured');
  };

  return (
    <section id="koleksi" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 scroll-mt-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E3DC]">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1D1B] tracking-tight">
            Koleksi Pilihan
          </h2>
          <p className="mt-2 text-sm text-[#625E58]">
            Menampilkan <span className="tabular-nums font-medium text-[#1F1D1B]">{filteredProducts.length}</span> rancangan siap kirim hari ini.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-72">
            <label htmlFor="catalog-search" className="sr-only">
              Cari kebaya
            </label>
            <Search
              className="w-4 h-4 text-[#625E58] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kebaya, bahan, warna..."
              className="w-full pl-9 pr-8 py-2.5 text-sm bg-white border border-[#E5E3DC] rounded-sm text-[#1F1D1B] placeholder:text-[#8A857D] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#625E58] hover:text-[#1F1D1B] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div>
            <label htmlFor="catalog-sort" className="sr-only">
              Urutkan produk
            </label>
            <select
              id="catalog-sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="w-full sm:w-auto pl-3 pr-8 py-2.5 text-sm bg-white border border-[#E5E3DC] rounded-sm text-[#1F1D1B] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] cursor-pointer"
            >
              <option value="featured">Urutkan: Unggulan</option>
              <option value="newest">Terbaru</option>
              <option value="price-asc">Harga Terendah</option>
              <option value="price-desc">Harga Tertinggi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Interactive category filter bar */}
      <div
        className="flex items-center gap-2 overflow-x-auto py-5 no-scrollbar"
        role="tablist"
        aria-label="Filter kategori kebaya"
      >
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] ${
                active
                  ? 'bg-[#1F1D1B] text-white'
                  : 'bg-[#F3F2EE] text-[#625E58] hover:text-[#1F1D1B] hover:bg-[#E8E5DD]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Product grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-16 px-4 text-center border border-[#E5E3DC] bg-[#F3F2EE]/60 mt-2">
          <p className="font-serif text-xl text-[#1F1D1B]">
            Tidak ada kebaya yang sesuai dengan filter Anda
          </p>
          <p className="mt-2 text-sm text-[#625E58]">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-xl cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 mt-4">
          {filteredProducts.map((product) => {
            const outOfStock = product.stock <= 0;
            return (
              <article
                key={product.id}
                className="group flex flex-col h-full transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="relative aspect-[3/4] w-full bg-[#F3F2EE] overflow-hidden border border-[#E5E3DC]">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="w-full h-full block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B4D3E]"
                    aria-label={`Lihat detail ${product.name}`}
                  >
                    <SafeImage
                      src={product.imageUrl}
                      alt={`${product.name} warna ${product.colorName}`}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackLabel={product.name}
                    />
                  </button>

                  {product.badge && !outOfStock && (
                    <span className="absolute top-3 left-3 text-[11px] font-medium text-[#1F1D1B] bg-[#FAFAF8]/92 px-2.5 py-1 border border-[#E5E3DC] pointer-events-none">
                      {product.badge}
                    </span>
                  )}
                  {outOfStock && (
                    <span className="absolute top-3 left-3 text-[11px] font-medium text-white bg-[#1F1D1B]/85 px-2.5 py-1 pointer-events-none">
                      Stok Habis
                    </span>
                  )}
                </div>

                {/* Unboxed quiet metadata matching zero-pill discipline */}
                <div className="pt-4 flex flex-col flex-1 justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-[#625E58]">
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{product.colorName}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="mt-1 text-left font-serif text-lg font-semibold text-[#1F1D1B] hover:text-[#1B4D3E] transition-colors cursor-pointer block"
                    >
                      {product.name}
                    </button>

                    <p className="mt-1 text-xs text-[#625E58] line-clamp-1">
                      {product.fabric}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E5E3DC] flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="text-sm font-semibold text-[#1F1D1B] tabular-nums whitespace-nowrap">
                        {formatRupiah(product.price)}
                      </span>
                      {product.compareAtPrice && product.compareAtPrice > product.price && (
                        <span className="text-xs text-[#8A857D] line-through tabular-nums whitespace-nowrap">
                          {formatRupiah(product.compareAtPrice)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => onQuickAdd(product)}
                      aria-label={`Tambah ${product.name} ke tas`}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                        outOfStock
                          ? 'bg-[#F3F2EE] text-[#8A857D] cursor-not-allowed'
                          : 'bg-white border border-[#E5E3DC] text-[#1F1D1B] hover:bg-[#1B4D3E] hover:text-white hover:border-[#1B4D3E] cursor-pointer'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      {outOfStock ? 'Habis' : 'Tambah'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
