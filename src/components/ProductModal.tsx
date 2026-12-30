import { useEffect, useState } from 'react';
import { Minus, Plus, ShieldCheck, Truck, X } from 'lucide-react';
import { Product, SizeOption } from '../types/store';
import { formatRupiah } from '../utils/commerce';
import { SafeImage } from './SafeImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: SizeOption, quantity: number) => void;
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<SizeOption>('M');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0] ?? 'M');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const outOfStock = product.stock <= 0;
  const maxQty = Math.max(1, product.stock);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1D1B]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FAFAF8] border border-[#E5E3DC] grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="absolute top-3 right-3 z-10 w-10 h-10 inline-flex items-center justify-center bg-[#FAFAF8]/90 border border-[#E5E3DC] text-[#1F1D1B] hover:bg-white rounded-xl cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Product photography */}
        <div className="bg-[#F3F2EE] aspect-[3/4] md:aspect-auto md:min-h-[520px] overflow-hidden">
          <SafeImage
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover object-top"
            fallbackLabel={product.name}
          />
        </div>

        {/* Right: Contiguous purchase module */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#625E58]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>SKU {product.sku}</span>
            </div>

            <h2
              id="pdp-modal-title"
              className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#1F1D1B] tracking-tight"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-xl font-semibold text-[#1F1D1B] tabular-nums">
                {formatRupiah(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-sm text-[#8A857D] line-through tabular-nums">
                  {formatRupiah(product.compareAtPrice)}
                </span>
              )}
            </div>

            <p className="mt-4 text-sm text-[#625E58] leading-relaxed">
              {product.description}
            </p>

            {/* Color & fabric details */}
            <div className="mt-5 pt-5 border-t border-[#E5E3DC] space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#625E58]">Warna</span>
                <span className="flex items-center gap-2 text-[#1F1D1B] font-medium">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15 inline-block"
                    style={{ backgroundColor: product.colorHex }}
                    aria-hidden="true"
                  />
                  {product.colorName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#625E58]">Bahan</span>
                <span className="text-[#1F1D1B] font-medium text-right">{product.fabric}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#625E58]">Ketersediaan</span>
                <span className={`font-medium tabular-nums ${outOfStock ? 'text-red-700' : 'text-[#1B4D3E]'}`}>
                  {outOfStock ? 'Stok habis' : `Tersedia ${product.stock} potong`}
                </span>
              </div>
            </div>

            {/* Size selector */}
            <div className="mt-6">
              <span className="block text-xs font-medium text-[#1F1D1B] mb-2">
                Pilih Ukuran
              </span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={active}
                      className={`min-w-[52px] h-11 px-3 text-sm font-medium border rounded-xl transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1F1D1B] text-white border-[#1F1D1B]'
                          : 'bg-white text-[#1F1D1B] border-[#E5E3DC] hover:border-[#1F1D1B]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity stepper */}
            <div className="mt-5">
              <span className="block text-xs font-medium text-[#1F1D1B] mb-2">
                Jumlah
              </span>
              <div className="inline-flex items-center border border-[#E5E3DC] bg-white rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={outOfStock || quantity <= 1}
                  aria-label="Kurangi jumlah"
                  className="w-10 h-10 inline-flex items-center justify-center text-[#1F1D1B] hover:bg-[#F3F2EE] disabled:text-[#B5B0A8] cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  disabled={outOfStock || quantity >= maxQty}
                  aria-label="Tambah jumlah"
                  className="w-10 h-10 inline-flex items-center justify-center text-[#1F1D1B] hover:bg-[#F3F2EE] disabled:text-[#B5B0A8] cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                onAddToCart(product, selectedSize, quantity);
                onClose();
              }}
              className="w-full py-3.5 px-6 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] disabled:bg-[#B5B0A8] transition-colors rounded-xl cursor-pointer disabled:cursor-not-allowed"
            >
              {outOfStock
                ? 'Stok Habis'
                : `Tambah ke Tas · ${formatRupiah(product.price * quantity)}`}
            </button>

            <div className="pt-3 border-t border-[#E5E3DC] space-y-1.5 text-xs text-[#625E58]">
              <p className="flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-[#1B4D3E] shrink-0" aria-hidden="true" />
                <span>Mendukung GoSend Instant, GrabExpress &amp; Lalamove Mobil.</span>
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1B4D3E] shrink-0" aria-hidden="true" />
                <span>Perawatan: {product.careNote}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
