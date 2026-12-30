import { useEffect, useState } from 'react';
import { CheckCircle2, MapPin, Search, Truck } from 'lucide-react';
import { Order, OrderStatus } from '../types/store';
import {
  formatRupiah,
  formatShortDate,
  ORDER_STATUS_SEQUENCE,
} from '../utils/commerce';
import { SafeImage } from './SafeImage';

interface OrderTrackingViewProps {
  orders: Order[];
  initialOrderNumber?: string | null;
  onContinueShopping: () => void;
}

export function OrderTrackingView({
  orders,
  initialOrderNumber,
  onContinueShopping,
}: OrderTrackingViewProps) {
  const [searchInput, setSearchInput] = useState(initialOrderNumber ?? '');
  const [activeOrderNumber, setActiveOrderNumber] = useState<string>(
    initialOrderNumber ?? orders[0]?.orderNumber ?? ''
  );
  const [notFoundError, setNotFoundError] = useState(false);

  useEffect(() => {
    if (initialOrderNumber) {
      setActiveOrderNumber(initialOrderNumber);
      setSearchInput(initialOrderNumber);
      setNotFoundError(false);
    }
  }, [initialOrderNumber]);

  const activeOrder = orders.find(
    (o) => o.orderNumber.toLowerCase() === activeOrderNumber.toLowerCase()
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchInput.trim();
    if (!cleaned) return;
    const match = orders.find(
      (o) =>
        o.orderNumber.toLowerCase() === cleaned.toLowerCase() ||
        o.delivery.trackingCode.toLowerCase() === cleaned.toLowerCase()
    );
    if (match) {
      setActiveOrderNumber(match.orderNumber);
      setNotFoundError(false);
    } else {
      setNotFoundError(true);
    }
  };

  const currentStepIndex = activeOrder
    ? ORDER_STATUS_SEQUENCE.indexOf(activeOrder.status)
    : -1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E3DC]">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1D1B] tracking-tight">
            Lacak Pesanan &amp; Pengiriman
          </h1>
          <p className="mt-2 text-sm text-[#625E58]">
            Masukkan nomor pesanan (contoh: SS-2026-1042) atau nomor resi kurir instan.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex items-stretch gap-2 w-full md:w-auto">
          <div className="relative flex-1 sm:w-72">
            <label htmlFor="tracking-search" className="sr-only">
              Nomor pesanan atau resi
            </label>
            <Search
              className="w-4 h-4 text-[#625E58] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="tracking-search"
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setNotFoundError(false);
              }}
              placeholder="SS-2026-1042 atau resi..."
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#E5E3DC] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-xl cursor-pointer whitespace-nowrap shrink-0"
          >
            Lacak
          </button>
        </form>
      </div>

      {notFoundError && (
        <div
          className="mt-6 p-4 border border-red-200 bg-red-50 text-sm text-red-800"
          role="alert"
        >
          Pesanan atau resi “{searchInput}” tidak ditemukan. Pilih dari daftar pesanan terbaru di bawah.
        </div>
      )}

      {/* Recent orders quick selector */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
        <span className="text-xs text-[#625E58] whitespace-nowrap mr-1">Pesanan Terbaru:</span>
        {orders.slice(0, 6).map((order) => {
          const active = activeOrder?.orderNumber === order.orderNumber;
          return (
            <button
              key={order.id}
              type="button"
              onClick={() => {
                setActiveOrderNumber(order.orderNumber);
                setSearchInput(order.orderNumber);
                setNotFoundError(false);
              }}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                active
                  ? 'bg-[#1F1D1B] text-white border-[#1F1D1B]'
                  : 'bg-white text-[#1F1D1B] border-[#E5E3DC] hover:bg-[#F3F2EE]'
              }`}
            >
              {order.orderNumber} · {order.status}
            </button>
          );
        })}
      </div>

      {!activeOrder ? (
        <div className="mt-8 p-12 text-center border border-[#E5E3DC] bg-white">
          <p className="font-serif text-xl text-[#1F1D1B]">Belum ada pesanan tersimpan</p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="mt-5 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-xl cursor-pointer"
          >
            Mulai Belanja
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Status timeline & instant courier info */}
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-white border border-[#E5E3DC] p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-[#E5E3DC]">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#625E58]">
                    <span className="tabular-nums font-medium text-[#1F1D1B]">
                      {activeOrder.orderNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatShortDate(activeOrder.createdAt)}</span>
                  </div>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1F1D1B]">
                    {activeOrder.status}
                  </h2>
                </div>
                <div className="text-left sm:text-right">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B4D3E]">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    {activeOrder.status === OrderStatus.PENDING_PAYMENT
                      ? 'Menunggu Pembayaran'
                      : 'Pembayaran Terverifikasi Otomatis'}
                  </span>
                  <p className="text-xs text-[#625E58] mt-0.5">{activeOrder.payment.methodLabel}</p>
                </div>
              </div>

              {/* Horizontal step indicator */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-3">
                {ORDER_STATUS_SEQUENCE.map((step, idx) => {
                  const done = idx <= currentStepIndex;
                  const current = idx === currentStepIndex;
                  return (
                    <div
                      key={step}
                      className={`p-3 border rounded-sm text-xs ${
                        current
                          ? 'border-[#1B4D3E] bg-[#1B4D3E]/[0.05] text-[#1F1D1B] font-semibold'
                          : done
                          ? 'border-[#E5E3DC] bg-[#F3F2EE] text-[#1F1D1B]'
                          : 'border-[#E5E3DC] bg-white text-[#8A857D]'
                      }`}
                    >
                      <span className="block tabular-nums text-[11px] opacity-75 mb-1">
                        0{idx + 1}
                      </span>
                      <span className="leading-snug block">{step}</span>
                    </div>
                  );
                })}
              </div>

              {/* Timeline entries */}
              <ol className="mt-8 space-y-5 border-t border-[#E5E3DC] pt-6">
                {[...activeOrder.timeline].reverse().map((entry, index) => (
                  <li key={`${entry.status}-${index}`} className="flex items-start gap-4 text-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1B4D3E] mt-1.5 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-[#1F1D1B]">{entry.status}</p>
                      <p className="text-xs text-[#625E58] mt-0.5">{entry.note}</p>
                      <p className="text-[11px] text-[#8A857D] mt-1 tabular-nums">
                        {formatShortDate(entry.timestamp)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Instant courier block */}
            <section className="bg-white border border-[#E5E3DC] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E5E3DC]">
                <h3 className="font-serif text-lg font-semibold text-[#1F1D1B]">
                  Detail Kurir &amp; Resi Pengiriman
                </h3>
                <Truck className="w-5 h-5 text-[#1B4D3E]" aria-hidden="true" />
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="block text-xs text-[#625E58]">Layanan Pengiriman</span>
                  <span className="font-medium text-[#1F1D1B]">
                    {activeOrder.delivery.providerName} · {activeOrder.delivery.serviceLabel}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-[#625E58]">Nomor Resi</span>
                  <span className="font-mono font-medium text-[#1F1D1B] tabular-nums">
                    {activeOrder.delivery.trackingCode}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-[#625E58]">Kurir Ditugaskan</span>
                  <span className="font-medium text-[#1F1D1B]">
                    {activeOrder.delivery.driverName || 'Menunggu verifikasi pembayaran'}
                  </span>
                  {activeOrder.delivery.driverPlate && (
                    <span className="block text-xs text-[#625E58] tabular-nums">
                      Pelat {activeOrder.delivery.driverPlate}
                    </span>
                  )}
                </div>
                <div>
                  <span className="block text-xs text-[#625E58]">Estimasi Tiba</span>
                  <span className="font-medium text-[#1F1D1B]">
                    {activeOrder.delivery.etaText}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E5E3DC] flex items-start gap-2.5 text-xs text-[#625E58]">
                <MapPin className="w-4 h-4 text-[#1B4D3E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#1F1D1B]">
                    {activeOrder.customer.fullName} · {activeOrder.customer.phone}
                  </p>
                  <p className="mt-0.5">
                    {activeOrder.customer.address}, {activeOrder.customer.district},{' '}
                    {activeOrder.customer.postalCode}
                  </p>
                  {activeOrder.customer.courierNote && (
                    <p className="mt-0.5">Catatan: {activeOrder.customer.courierNote}</p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Right: Receipt Summary */}
          <aside className="lg:col-span-5">
            <div className="bg-white border border-[#E5E3DC] p-6 sm:p-8 space-y-5">
              <h3 className="font-serif text-lg font-semibold text-[#1F1D1B] pb-4 border-b border-[#E5E3DC]">
                Rincian Struk Pesanan
              </h3>

              <ul className="divide-y divide-[#E5E3DC]">
                {activeOrder.items.map((item) => (
                  <li key={`${item.productId}-${item.size}`} className="py-3 flex gap-3.5">
                    <div className="w-14 h-18 bg-[#F3F2EE] border border-[#E5E3DC] shrink-0 overflow-hidden">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover object-top"
                        fallbackLabel={item.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#1F1D1B] truncate">{item.name}</p>
                      <p className="text-xs text-[#625E58] mt-0.5">
                        Ukuran {item.size} · {item.quantity} × {formatRupiah(item.price)}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-[#1F1D1B] tabular-nums whitespace-nowrap">
                      {formatRupiah(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-[#E5E3DC] space-y-2 text-sm">
                <div className="flex justify-between text-[#625E58]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#1F1D1B]">
                    {formatRupiah(activeOrder.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#625E58]">
                  <span>Ongkos Kirim ({activeOrder.delivery.providerName})</span>
                  <span className="tabular-nums text-[#1F1D1B]">
                    {activeOrder.shippingFee === 0
                      ? 'Gratis'
                      : formatRupiah(activeOrder.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-[#625E58]">
                  <span>Kode Unik Pembayaran</span>
                  <span className="tabular-nums text-[#1F1D1B]">
                    {formatRupiah(activeOrder.uniqueCode)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#E5E3DC] text-base font-semibold text-[#1F1D1B]">
                  <span>Total Dibayar</span>
                  <span className="tabular-nums">{formatRupiah(activeOrder.total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onContinueShopping}
                className="w-full py-3 px-5 text-sm font-medium text-[#1F1D1B] bg-[#FAFAF8] border border-[#E5E3DC] hover:bg-[#F3F2EE] rounded-xl cursor-pointer"
              >
                Kembali Berbelanja
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
