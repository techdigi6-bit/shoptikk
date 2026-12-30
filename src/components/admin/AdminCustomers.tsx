import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Order } from '../../types/store';
import { aggregateCustomersFromOrders } from '../../utils/admin';
import { formatRupiah, formatShortDate } from '../../utils/commerce';

interface AdminCustomersProps {
  orders: Order[];
  onOpenOrderDetail: (orderId: string) => void;
}

export function AdminCustomers({ orders, onOpenOrderDetail }: AdminCustomersProps) {
  const [search, setSearch] = useState('');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const customers = useMemo(() => aggregateCustomersFromOrders(orders), [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const vipCount = customers.filter((c) => c.segment === 'VIP').length;
  const totalLtv = customers.reduce((sum, c) => sum + c.totalSpent, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-md p-4">
          <p className="text-xs text-slate-500">Total Pelanggan Unik</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {customers.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-md p-4">
          <p className="text-xs text-slate-500">Pelanggan Segmen VIP</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-orange-700 tabular-nums">
            {vipCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-md p-4">
          <p className="text-xs text-slate-500">Total Nilai Belanja Pelanggan</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {formatRupiah(totalLtv)}
          </p>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <div className="relative max-w-sm">
            <label htmlFor="admin-cust-search" className="sr-only">
              Cari pelanggan
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="admin-cust-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, WhatsApp, atau kecamatan..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Pelanggan</th>
                <th className="py-2.5 px-4 font-semibold">WhatsApp</th>
                <th className="py-2.5 px-4 font-semibold">Area</th>
                <th className="py-2.5 px-4 font-semibold">Segmen</th>
                <th className="py-2.5 px-4 font-semibold text-right">Order</th>
                <th className="py-2.5 px-4 font-semibold text-right">Total Belanja</th>
                <th className="py-2.5 px-4 font-semibold text-right">Riwayat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((customer) => {
                const expanded = expandedKey === customer.key;
                const segColor =
                  customer.segment === 'VIP'
                    ? 'text-orange-700'
                    : customer.segment === 'Reguler'
                    ? 'text-emerald-700'
                    : 'text-slate-600';
                return (
                  <tr key={customer.key} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{customer.fullName}</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        Terakhir: {formatShortDate(customer.lastOrderAt)}
                      </p>
                      {expanded && (
                        <ul className="mt-2 space-y-1 border-t border-slate-200 pt-2">
                          {customer.orders.map((ord) => (
                            <li key={ord.id} className="text-xs flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onOpenOrderDetail(ord.id)}
                                className="font-mono text-orange-700 hover:underline cursor-pointer"
                              >
                                {ord.orderNumber}
                              </button>
                              <span className="text-slate-500">· {ord.status}</span>
                              <span className="font-mono text-slate-700 tabular-nums">
                                {formatRupiah(ord.total)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                      {customer.phone}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {customer.district}
                    </td>
                    <td className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${segColor}`}>
                      {customer.segment}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-800 tabular-nums">
                      {customer.ordersCount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatRupiah(customer.totalSpent)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setExpandedKey(expanded ? null : customer.key)}
                        className="text-xs font-semibold text-orange-700 hover:text-orange-900 cursor-pointer"
                      >
                        {expanded ? 'Tutup' : 'Lihat'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
