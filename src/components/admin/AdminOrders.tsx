import { useMemo, useState } from 'react';
import { CheckCircle2, MapPin, Search, Truck, X } from 'lucide-react';
import { Order, OrderStatus } from '../../types/store';
import {
  formatRupiah,
  formatShortDate,
  getNextOrderStatus,
  getNextStatusActionLabel,
} from '../../utils/commerce';
import { SafeImage } from '../SafeImage';

interface AdminOrdersProps {
  orders: Order[];
  selectedOrderId: string | null;
  onSelectOrderId: (id: string | null) => void;
  onAdvanceStatus: (orderId: string) => void;
}

const STATUS_TABS: Array<{ value: string; label: string }> = [
  { value: 'Semua', label: 'Semua' },
  { value: OrderStatus.PENDING_PAYMENT, label: 'Menunggu Bayar' },
  { value: OrderStatus.PAID_PROCESSING, label: 'Perlu Diproses' },
  { value: OrderStatus.PICKUP, label: 'Penjemputan' },
  { value: OrderStatus.IN_TRANSIT, label: 'Dalam Kirim' },
  { value: OrderStatus.DELIVERED, label: 'Terkirim' },
];

export function AdminOrders({
  orders,
  selectedOrderId,
  onSelectOrderId,
  onAdvanceStatus,
}: AdminOrdersProps) {
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'Semua' || o.status === statusFilter;
      const matchQ =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.fullName.toLowerCase().includes(q) ||
        o.customer.phone.toLowerCase().includes(q) ||
        o.delivery.trackingCode.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [orders, statusFilter, search]);

  const activeOrder = orders.find((o) => o.id === selectedOrderId) ?? null;

  return (
    <div className="space-y-4">
      {/* Status segmented filter bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => {
          const count =
            tab.value === 'Semua'
              ? orders.length
              : orders.filter((o) => o.status === tab.value).length;
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`font-mono tabular-nums ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table Panel */}
      <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <div className="relative max-w-md">
            <label htmlFor="admin-order-search" className="sr-only">
              Cari pesanan
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="admin-order-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari no. order, nama pembeli, WhatsApp, atau resi..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Tidak ada pesanan dengan kriteria ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">No. Pesanan</th>
                  <th className="py-2.5 px-4 font-semibold">Pelanggan</th>
                  <th className="py-2.5 px-4 font-semibold">Metode Bayar</th>
                  <th className="py-2.5 px-4 font-semibold">Kurir Instan</th>
                  <th className="py-2.5 px-4 font-semibold">Status</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Total</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((order) => {
                  const nextStatus = getNextOrderStatus(order.status);
                  const actionLabel = getNextStatusActionLabel(order.status);
                  const statusTone =
                    order.status === OrderStatus.DELIVERED
                      ? 'text-emerald-700'
                      : order.status === OrderStatus.PENDING_PAYMENT
                      ? 'text-amber-600'
                      : 'text-orange-700';

                  return (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectOrderId(order.id)}
                          className="font-mono text-xs font-semibold text-orange-700 hover:underline cursor-pointer"
                        >
                          {order.orderNumber}
                        </button>
                        <p className="font-mono text-[11px] text-slate-400 mt-0.5 tabular-nums">
                          {formatShortDate(order.createdAt)}
                        </p>
                      </td>
                      <td className="py-3 px-4 min-w-[160px]">
                        <p className="font-medium text-slate-900">{order.customer.fullName}</p>
                        <p className="text-xs text-slate-500">{order.customer.district}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                        <p className="font-medium">{order.payment.methodLabel}</p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {order.payment.verifiedAutomatically ? 'Terverifikasi' : 'Pending'}
                        </p>
                      </td>
                      <td className="py-3 px-4 min-w-[160px]">
                        <p className="text-xs font-medium text-slate-800">
                          {order.delivery.providerName} · {order.delivery.serviceLabel}
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {order.delivery.trackingCode}
                        </p>
                      </td>
                      <td className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${statusTone}`}>
                        {order.status}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatRupiah(order.total)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectOrderId(order.id)}
                            className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                          >
                            Detail
                          </button>
                          {nextStatus && actionLabel && (
                            <button
                              type="button"
                              onClick={() => onAdvanceStatus(order.id)}
                              className="px-2.5 py-1.5 text-xs font-semibold text-white bg-orange-700 hover:bg-orange-800 rounded-xl cursor-pointer"
                            >
                              {actionLabel}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Slide-Over Order Detail Drawer */}
      {activeOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/50"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail pesanan ${activeOrder.orderNumber}`}
          onClick={() => onSelectOrderId(null)}
        >
          <div
            className="w-full max-w-lg h-full bg-white border-l border-slate-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <p className="font-mono text-xs text-orange-700 font-semibold">
                  {activeOrder.orderNumber}
                </p>
                <h3 className="text-base font-bold text-slate-900">{activeOrder.status}</h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectOrderId(null)}
                aria-label="Tutup detail pesanan"
                className="p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Customer & Address */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 mb-2 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-orange-700" />
                  Alamat Penerima
                </h4>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md text-xs space-y-1">
                  <p className="font-semibold text-slate-900 text-sm">
                    {activeOrder.customer.fullName}
                  </p>
                  <p className="font-mono text-slate-600">{activeOrder.customer.phone}</p>
                  <p className="text-slate-600">
                    {activeOrder.customer.address}, {activeOrder.customer.district},{' '}
                    {activeOrder.customer.postalCode}
                  </p>
                  {activeOrder.customer.courierNote && (
                    <p className="text-slate-500 pt-1">Catatan: {activeOrder.customer.courierNote}</p>
                  )}
                </div>
              </div>

              {/* Courier Info */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 mb-2 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-orange-700" />
                  Pengiriman &amp; Armada
                </h4>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Mitra</span>
                    <span className="font-semibold text-slate-900">
                      {activeOrder.delivery.providerName} · {activeOrder.delivery.serviceLabel}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Resi</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {activeOrder.delivery.trackingCode}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Kurir</span>
                    <span className="font-semibold text-slate-900">
                      {activeOrder.delivery.driverName || '-'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Pelat Kendaraan</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {activeOrder.delivery.driverPlate || '-'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 mb-2">Rincian Item</h4>
                <ul className="divide-y divide-slate-100 border border-slate-200 rounded-md">
                  {activeOrder.items.map((item) => (
                    <li key={`${item.productId}-${item.size}`} className="p-3 flex items-center gap-3">
                      <div className="w-11 h-14 bg-slate-100 border border-slate-200 rounded-sm overflow-hidden shrink-0">
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover object-top"
                          fallbackLabel={item.sku}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">{item.name}</p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          Size {item.size} · {item.quantity} × {formatRupiah(item.price)}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {formatRupiah(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">{formatRupiah(activeOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Ongkir ({activeOrder.delivery.providerName})</span>
                    <span className="font-mono tabular-nums">
                      {activeOrder.shippingFee === 0 ? 'Gratis' : formatRupiah(activeOrder.shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Kode Unik</span>
                    <span className="font-mono tabular-nums">{formatRupiah(activeOrder.uniqueCode)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">{formatRupiah(activeOrder.total)}</span>
                  </div>
                </div>
              </div>

              {/* Payment & Timeline */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Riwayat Status &amp; Pembayaran
                </h4>
                <ol className="space-y-3 border-l border-slate-200 pl-4 ml-1">
                  {[...activeOrder.timeline].reverse().map((entry, idx) => (
                    <li key={`${entry.status}-${idx}`} className="text-xs">
                      <p className="font-semibold text-slate-900">{entry.status}</p>
                      <p className="text-slate-600 mt-0.5">{entry.note}</p>
                      <p className="font-mono text-[11px] text-slate-400 mt-0.5 tabular-nums">
                        {formatShortDate(entry.timestamp)}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {getNextOrderStatus(activeOrder.status) && (
              <div className="p-4 border-t border-slate-200 bg-slate-50">
                <button
                  type="button"
                  onClick={() => onAdvanceStatus(activeOrder.id)}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 rounded-xl cursor-pointer"
                >
                  {getNextStatusActionLabel(activeOrder.status)}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
