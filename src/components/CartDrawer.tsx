import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CartItem } from '../types/store';
import {
  calculateCartTotals,
  formatRupiah,
  FREE_INSTANT_SHIPPING_THRESHOLD,
} from '../utils/commerce';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  freeShippingThreshold?: number;
  onClose: () => void;
  onUpdateQty: (productId: string, size: CartItem['size'], delta: number) => void;
  onRemoveItem: (productId: string, size: CartItem['size']) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  freeShippingThreshold = FREE_INSTANT_SHIPPING_THRESHOLD,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const { itemCount, subtotal } = calculateCartTotals(items);
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);
  const progressPct =
    freeShippingThreshold > 0
      ? Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100))
      : 100;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1F1D1B]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Tas Belanja"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAFAF8] h-full border-l border-[#E5E3DC] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E3DC] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#1F1D1B]">Tas Belanja</h2>
            <p className="text-xs text-[#625E58] tabular-nums">{itemCount} item dipilih</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tas belanja"
            className="w-10 h-10 inline-flex items-center justify-center text-[#1F1D1B] hover:bg-[#F3F2EE] rounded-xl cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free instant shipping progress */}
        {items.length > 0 && (
          <div className="px-6 py-3.5 bg-[#F3F2EE] border-b border-[#E5E3DC]">
            <p className="text-xs text-[#1F1D1B]">
              {remainingForFree === 0 ? (
                <span className="font-medium text-[#1B4D3E]">
                  Selamat, Anda mendapatkan gratis ongkir instan Jabodetabek.
                </span>
              ) : (
                <>
                  Tambah <span className="font-semibold tabular-nums">{formatRupiah(remainingForFree)}</span> lagi untuk gratis ongkir instan.
                </>
              )}
            </p>
            <div className="mt-2 h-1 w-full bg-[#E5E3DC] overflow-hidden">
              <div
                className="h-full bg-[#1B4D3E] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Itemized list */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-8 h-8 text-[#8A857D] mb-3" aria-hidden="true" />
              <p className="font-serif text-lg text-[#1F1D1B]">Tas belanja Anda kosong</p>
              <p className="mt-1.5 text-sm text-[#625E58] max-w-xs">
                Pilih kebaya modern favorit Anda dari koleksi kami untuk langsung dipesan.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-xl cursor-pointer"
              >
                Jelajahi Koleksi
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5E3DC]">
              {items.map((item) => (
                <li key={`${item.productId}-${item.size}`} className="py-4 flex gap-4">
                  <div className="w-20 h-26 bg-[#F3F2EE] border border-[#E5E3DC] shrink-0 overflow-hidden">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover object-top"
                      fallbackLabel={item.name}
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-base font-semibold text-[#1F1D1B] truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.productId, item.size)}
                          aria-label={`Hapus ${item.name} ukuran ${item.size}`}
                          className="p-1 text-[#8A857D] hover:text-red-700 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#625E58] mt-0.5">
                        Ukuran {item.size} · {item.colorName}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-[#E5E3DC] bg-white rounded-xl overflow-hidden">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.size, -1)}
                          aria-label={`Kurangi jumlah ${item.name}`}
                          className="w-8 h-8 inline-flex items-center justify-center text-[#1F1D1B] hover:bg-[#F3F2EE] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.maxStock}
                          onClick={() => onUpdateQty(item.productId, item.size, 1)}
                          aria-label={`Tambah jumlah ${item.name}`}
                          className="w-8 h-8 inline-flex items-center justify-center text-[#1F1D1B] hover:bg-[#F3F2EE] disabled:text-[#B5B0A8] cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#1F1D1B] tabular-nums">
                        {formatRupiah(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer summary */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E5E3DC] bg-white space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#625E58]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1F1D1B] tabular-nums">
                  {formatRupiah(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#625E58]">
                <span>Pengiriman Instan</span>
                <span>Dihitung saat checkout</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3.5 px-6 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] transition-colors rounded-xl cursor-pointer"
            >
              Lanjut ke Pembayaran
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
