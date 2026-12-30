import { useMemo, useState } from 'react';
import { Calculator, Truck } from 'lucide-react';
import { CourierId, Order, OrderStatus, ShippingZone, StoreSettings } from '../../types/store';
import { SHIPPING_ZONE_OPTIONS } from '../../data/seed';
import { calculateInstantShippingQuotes, formatRupiah } from '../../utils/commerce';
import { computeCourierStats } from '../../utils/admin';

interface AdminShippingProps {
  orders: Order[];
  settings: StoreSettings;
  onToggleCourier: (courierId: CourierId) => void;
  onAdvanceOrderStatus: (orderId: string) => void;
  onOpenOrderDetail: (orderId: string) => void;
}

const COURIER_CATALOG: Array<{
  id: CourierId;
  name: string;
  service: string;
  coverage: string;
  eta: string;
}> = [
  {
    id: 'gosend-instant',
    name: 'GoSend',
    service: 'Instant Courier (Motor)',
    coverage: 'Jabodetabek (Radius 40 km)',
    eta: '1–2 jam',
  },
  {
    id: 'grab-instant',
    name: 'GrabExpress',
    service: 'Instant Courier (Motor)',
    coverage: 'Jabodetabek & Asuransi Rp 5jt',
    eta: '1–2 jam',
  },
  {
    id: 'lalamove-car',
    name: 'Lalamove',
    service: 'Prioritas Mobil (MPV/Box)',
    coverage: 'Khusus kebaya pengantin & kotak besar',
    eta: '60–90 menit',
  },
  {
    id: 'jne-yes',
    name: 'JNE Express',
    service: 'YES (Yakin Esok Sampai)',
    coverage: 'Seluruh Kota Besar Indonesia',
    eta: '1 hari kerja',
  },
];

export function AdminShipping({
  orders,
  settings,
  onToggleCourier,
  onAdvanceOrderStatus,
  onOpenOrderDetail,
}: AdminShippingProps) {
  const [simZone, setSimZone] = useState<ShippingZone>('jakarta-selatan');
  const [simSubtotal, setSimSubtotal] = useState('1250000');
  const [simItems, setSimItems] = useState('1');

  const courierStats = useMemo(() => computeCourierStats(orders), [orders]);
  const activeShipments = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === OrderStatus.PAID_PROCESSING ||
          o.status === OrderStatus.PICKUP ||
          o.status === OrderStatus.IN_TRANSIT
      ),
    [orders]
  );

  const simulatedQuotes = useMemo(
    () =>
      calculateInstantShippingQuotes(
        simZone,
        Math.max(0, Number(simSubtotal) || 0),
        Math.max(1, Number(simItems) || 1),
        {
          freeShippingThreshold: settings.freeShippingThreshold,
          enabledCouriers: settings.enabledCouriers,
        }
      ),
    [simZone, simSubtotal, simItems, settings]
  );

  const enabledCount = Object.values(settings.enabledCouriers).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Courier Partner Integration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {COURIER_CATALOG.map((courier) => {
          const isEnabled = settings.enabledCouriers[courier.id] !== false;
          const isLastEnabled = isEnabled && enabledCount <= 1;
          const stats = courierStats[courier.id];
          return (
            <div
              key={courier.id}
              className="bg-white border border-slate-200 rounded-md p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-orange-700 shrink-0" aria-hidden="true" />
                    <h3 className="text-sm font-bold text-slate-900">{courier.name}</h3>
                    <span className="text-xs text-slate-500">· {courier.service}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {courier.coverage} · Estimasi {courier.eta}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isEnabled}
                  aria-label={`Aktifkan layanan ${courier.name}`}
                  disabled={isLastEnabled}
                  onClick={() => onToggleCourier(courier.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
                    isEnabled
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {isEnabled ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="block text-slate-400">Total Kirim</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {stats.count} order
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400">Sedang Jalan</span>
                  <span className="font-mono font-semibold text-orange-700 tabular-nums">
                    {stats.active} aktif
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-slate-400">Nilai Ongkir</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {formatRupiah(stats.totalFee)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Shipping Quote Simulator + Active Dispatch Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-md p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Calculator className="w-4 h-4 text-orange-700" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">Simulasi Tarif Ongkir Instan</h2>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label htmlFor="sim-zone" className="block font-semibold text-slate-700 mb-1">
                Zona Tujuan
              </label>
              <select
                id="sim-zone"
                value={simZone}
                onChange={(e) => setSimZone(e.target.value as ShippingZone)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
              >
                {SHIPPING_ZONE_OPTIONS.map((z) => (
                  <option key={z.value} value={z.value}>
                    {z.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sim-subtotal" className="block font-semibold text-slate-700 mb-1">
                  Subtotal Belanja (Rp)
                </label>
                <input
                  id="sim-subtotal"
                  type="number"
                  min={0}
                  value={simSubtotal}
                  onChange={(e) => setSimSubtotal(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
              <div>
                <label htmlFor="sim-items" className="block font-semibold text-slate-700 mb-1">
                  Jumlah Item
                </label>
                <input
                  id="sim-items"
                  type="number"
                  min={1}
                  value={simItems}
                  onChange={(e) => setSimItems(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>
            </div>
          </div>

          <ul className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
            {simulatedQuotes.map((q) => (
              <li key={q.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900">
                    {q.providerName} · {q.serviceLabel}
                  </p>
                  <p className="text-slate-500">Estimasi {q.etaText}</p>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <span className="font-semibold text-slate-900">
                    {q.price === 0 ? 'Gratis' : formatRupiah(q.price)}
                  </span>
                  {q.freeEligible && q.price < q.originalPrice && (
                    <span className="block text-[11px] text-slate-400 line-through">
                      {formatRupiah(q.originalPrice)}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-slate-500">
            Ambang gratis ongkir aktif:{' '}
            <span className="font-mono font-semibold text-slate-700">
              {formatRupiah(settings.freeShippingThreshold)}
            </span>
          </p>
        </section>

        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-md overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Antrean Armada Pengiriman Aktif</h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {activeShipments.length} paket
            </span>
          </div>

          {activeShipments.length === 0 ? (
            <div className="py-12 px-4 text-center text-sm text-slate-500">
              Tidak ada pengiriman yang sedang berjalan saat ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">Resi &amp; Order</th>
                    <th className="py-2.5 px-4 font-semibold">Kurir / Pelat</th>
                    <th className="py-2.5 px-4 font-semibold">Tujuan</th>
                    <th className="py-2.5 px-4 font-semibold">Status</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeShipments.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="font-mono text-xs font-semibold text-slate-900">
                          {order.delivery.trackingCode}
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenOrderDetail(order.id)}
                          className="font-mono text-[11px] text-orange-700 hover:underline cursor-pointer"
                        >
                          {order.orderNumber}
                        </button>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="text-xs font-semibold text-slate-900">
                          {order.delivery.providerName} · {order.delivery.driverName}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {order.delivery.driverPlate}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {order.customer.fullName} · {order.customer.district}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-orange-700 whitespace-nowrap">
                        {order.status}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onAdvanceOrderStatus(order.id)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-white bg-orange-700 hover:bg-orange-800 rounded-xl cursor-pointer"
                        >
                          Lanjutkan
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
