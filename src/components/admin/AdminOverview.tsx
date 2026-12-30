import { useMemo, useState } from 'react';
import { AlertTriangle, Plus } from 'lucide-react';
import { Order, Product, ProductCategory } from '../../types/store';
import { computeAdminMetrics, formatRupiah } from '../../utils/commerce';
import {
  buildRevenueSeries,
  computeAverageOrderValue,
  computeInventoryStats,
} from '../../utils/admin';
import { AdminSection } from './AdminLayout';

interface AdminOverviewProps {
  products: Product[];
  orders: Order[];
  onQuickRestock: (productId: string, amount: number) => void;
  onNavigateSection: (section: AdminSection) => void;
  onOpenOrderDetail: (orderId: string) => void;
}

const CATEGORIES: Array<Exclude<ProductCategory, ProductCategory.ALL>> = [
  ProductCategory.MODERN,
  ProductCategory.KUTUBARU,
  ProductCategory.BRIDAL,
  ProductCategory.BROKAT,
  ProductCategory.ENCIM,
];

export function AdminOverview({
  products,
  orders,
  onQuickRestock,
  onNavigateSection,
  onOpenOrderDetail,
}: AdminOverviewProps) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const metrics = useMemo(() => computeAdminMetrics(products, orders), [products, orders]);
  const invStats = useMemo(() => computeInventoryStats(products), [products]);
  const aov = useMemo(() => computeAverageOrderValue(orders), [orders]);
  const revenueSeries = useMemo(() => buildRevenueSeries(orders, 7), [orders]);

  const maxRevenue = Math.max(1000000, ...revenueSeries.map((d) => d.revenue));
  const hoveredPoint = revenueSeries.find((d) => d.dateKey === hoveredDay) ?? null;

  const lowStockProducts = useMemo(
    () =>
      products
        .filter((p) => p.stock <= 5)
        .sort((a, b) => a.stock - b.stock),
    [products]
  );

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { models: number; units: number; value: number }>();
    for (const c of CATEGORIES) {
      map.set(c, { models: 0, units: 0, value: 0 });
    }
    for (const p of products) {
      const curr = map.get(p.category) ?? { models: 0, units: 0, value: 0 };
      map.set(p.category, {
        models: curr.models + 1,
        units: curr.units + p.stock,
        value: curr.value + p.price * p.stock,
      });
    }
    return Array.from(map.entries()).map(([category, data]) => ({ category, ...data }));
  }, [products]);

  const maxCatValue = Math.max(1, ...categoryBreakdown.map((c) => c.value));

  return (
    <div className="space-y-6">
      {/* 4-column executive KPI grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-md p-5">
          <p className="text-xs font-medium text-slate-500">Pendapatan Terverifikasi</p>
          <p className="mt-2 font-mono text-xl xl:text-2xl font-semibold text-slate-900 tabular-nums whitespace-nowrap">
            {formatRupiah(metrics.totalRevenue)}
          </p>
          <p className="mt-1.5 text-xs text-emerald-700 font-medium tabular-nums">
            {metrics.paidOrdersCount} transaksi lunas
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-5">
          <p className="text-xs font-medium text-slate-500">Rata-Rata Nilai Pesanan</p>
          <p className="mt-2 font-mono text-xl xl:text-2xl font-semibold text-slate-900 tabular-nums whitespace-nowrap">
            {formatRupiah(aov)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Dari {metrics.totalOrders} total order
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-5">
          <p className="text-xs font-medium text-slate-500">Nilai Inventaris Gudang</p>
          <p className="mt-2 font-mono text-xl xl:text-2xl font-semibold text-slate-900 tabular-nums whitespace-nowrap">
            {formatRupiah(invStats.totalInventoryValue)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {invStats.totalUnits} potong · {metrics.totalProducts} model
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-5">
          <p className="text-xs font-medium text-slate-500">Peringatan Stok</p>
          <p
            className={`mt-2 font-mono text-xl xl:text-2xl font-semibold tabular-nums ${
              metrics.outOfStockCount > 0
                ? 'text-rose-600'
                : metrics.lowStockCount > 0
                ? 'text-amber-600'
                : 'text-emerald-600'
            }`}
          >
            {metrics.lowStockCount + metrics.outOfStockCount} model
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {metrics.outOfStockCount} habis · {metrics.lowStockCount} stok ≤ 5
          </p>
        </div>
      </div>

      {/* Main Analytics Split: 7-Day Revenue Chart + Low Stock Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* 7-day Revenue Chart */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-md p-6 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Performa Pendapatan 7 Hari Terakhir
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Arahkan kursor pada batang untuk melihat detail harian.
              </p>
            </div>
            <div className="text-left sm:text-right h-9">
              {hoveredPoint ? (
                <>
                  <p className="font-mono text-sm font-semibold text-orange-700 tabular-nums">
                    {formatRupiah(hoveredPoint.revenue)}
                  </p>
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    {hoveredPoint.label} · {hoveredPoint.ordersCount} pesanan
                  </p>
                </>
              ) : (
                <>
                  <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {formatRupiah(revenueSeries.reduce((s, d) => s + d.revenue, 0))}
                  </p>
                  <p className="text-[11px] text-slate-500">Total 7 hari</p>
                </>
              )}
            </div>
          </div>

          <div className="h-52 flex items-end gap-3 pt-4 border-t border-slate-100">
            {revenueSeries.map((day) => {
              const heightPct = day.revenue > 0 ? Math.max(8, Math.round((day.revenue / maxRevenue) * 100)) : 3;
              const isHovered = hoveredDay === day.dateKey;
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onMouseEnter={() => setHoveredDay(day.dateKey)}
                  onMouseLeave={() => setHoveredDay(null)}
                  onFocus={() => setHoveredDay(day.dateKey)}
                  onBlur={() => setHoveredDay(null)}
                  aria-label={`${day.label}: ${formatRupiah(day.revenue)}, ${day.ordersCount} pesanan`}
                  className="flex-1 h-full flex flex-col justify-end items-center gap-2 group cursor-pointer focus-visible:outline-none"
                >
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      className={`w-full max-w-[44px] rounded-t-sm transition-colors ${
                        day.revenue === 0
                          ? 'bg-slate-200'
                          : isHovered
                          ? 'bg-orange-700'
                          : 'bg-orange-600/85 group-hover:bg-orange-700'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Low Stock Quick Restock Panel */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-md p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              <h2 className="text-sm font-bold text-slate-900">Perlu Restok Segera</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('products')}
              className="text-xs font-semibold text-orange-700 hover:text-orange-800 cursor-pointer"
            >
              Kelola Semua
            </button>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-8 text-xs text-slate-500">
              Seluruh produk memiliki stok aman (&gt; 5 potong).
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 mt-1 flex-1">
              {lowStockProducts.slice(0, 5).map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{item.name}</p>
                    <p className="text-xs text-slate-500 font-mono">
                      {item.sku} ·{' '}
                      <span className={item.stock === 0 ? 'text-rose-600 font-semibold' : 'text-amber-600 font-semibold'}>
                        Sisa {item.stock}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickRestock(item.id, 5)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-orange-700 bg-orange-50 hover:bg-orange-100 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>5 Stok</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Category Value Breakdown & Recent Orders */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-md p-6">
          <h2 className="text-sm font-bold text-slate-900 mb-5">
            Valuasi Stok per Kategori
          </h2>
          <div className="space-y-4">
            {categoryBreakdown.map((cat) => {
              const pct = Math.round((cat.value / maxCatValue) * 100);
              return (
                <div key={cat.category}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-800">{cat.category}</span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {cat.units} pcs · {formatRupiah(cat.value)}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-orange-700 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-md overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Antrean Pesanan &amp; Kurir Terbaru
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('orders')}
              className="text-xs font-semibold text-orange-700 hover:text-orange-800 cursor-pointer"
            >
              Semua Pesanan
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Order</th>
                  <th className="py-2.5 px-3 font-semibold">Pelanggan</th>
                  <th className="py-2.5 px-3 font-semibold">Kurir &amp; Resi</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono text-xs whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenOrderDetail(order.id)}
                        className="text-orange-700 font-semibold hover:underline cursor-pointer"
                      >
                        {order.orderNumber}
                      </button>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-800 whitespace-nowrap">
                      {order.customer.fullName}
                    </td>
                    <td className="py-3 px-3 text-xs whitespace-nowrap">
                      <p className="font-medium text-slate-700">{order.delivery.providerName}</p>
                      <p className="font-mono text-[11px] text-slate-500">{order.delivery.trackingCode}</p>
                    </td>
                    <td className="py-3 px-3 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {order.status}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatRupiah(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
