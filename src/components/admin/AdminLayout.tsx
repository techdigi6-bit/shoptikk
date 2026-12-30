import { ReactNode, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  X,
} from 'lucide-react';

export type AdminSection =
  | 'overview'
  | 'products'
  | 'orders'
  | 'shipping'
  | 'customers'
  | 'settings';

interface AdminLayoutProps {
  storeName: string;
  activeSection: AdminSection;
  productCount: number;
  orderCount: number;
  pendingCount: number;
  lowStockCount: number;
  onSelectSection: (section: AdminSection) => void;
  onReturnToStore: () => void;
  onQuickAddProduct: () => void;
  children: ReactNode;
}

const SECTION_META: Record<AdminSection, { label: string; subtitle: string }> = {
  overview: {
    label: 'Ringkasan Eksekutif',
    subtitle: 'Pantau omzet, pesanan aktif, stok inventaris, dan pengiriman instan hari ini.',
  },
  products: {
    label: 'Katalog & Inventaris',
    subtitle: 'Kelola daftar kebaya, harga jual, variasi ukuran, foto studio, dan stok gudang.',
  },
  orders: {
    label: 'Pesanan & Pembayaran',
    subtitle: 'Verifikasi pembayaran otomatis, periksa rincian invoice, dan proses pemenuhan order.',
  },
  shipping: {
    label: 'Integrasi Kurir Instan',
    subtitle: 'Atur mitra pengiriman, simulasi tarif per zona, dan pantau armada kurir aktif.',
  },
  customers: {
    label: 'Data Pelanggan',
    subtitle: 'Daftar pembeli teragregasi lengkap dengan segmen loyalitas dan riwayat transaksi.',
  },
  settings: {
    label: 'Pengaturan Toko',
    subtitle: 'Konfigurasi alamat pickup, batas gratis ongkir instan, ekspor data CSV, dan reset demo.',
  },
};

export function AdminLayout({
  storeName,
  activeSection,
  productCount,
  orderCount,
  pendingCount,
  lowStockCount,
  onSelectSection,
  onReturnToStore,
  onQuickAddProduct,
  children,
}: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: typeof BarChart3;
    count?: number;
    alert?: boolean;
  }> = [
    { id: 'overview', label: 'Ringkasan', icon: BarChart3 },
    { id: 'products', label: 'Produk & Stok', icon: Package, count: productCount, alert: lowStockCount > 0 },
    { id: 'orders', label: 'Pesanan', icon: ShoppingCart, count: orderCount, alert: pendingCount > 0 },
    { id: 'shipping', label: 'Pengiriman Instan', icon: Truck },
    { id: 'customers', label: 'Pelanggan', icon: Users },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  const handleSelect = (id: AdminSection) => {
    setSidebarOpen(false);
    onSelectSection(id);
  };

  const meta = SECTION_META[activeSection];

  return (
    <div
      className="admin-console min-h-screen flex bg-slate-100 text-slate-900"
      style={{ fontFamily: 'var(--font-admin)' }}
    >
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Deep Slate Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-200 border-r border-slate-800 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Navigasi panel admin"
      >
        {/* Console Brand */}
        <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight text-white truncate">
              {storeName} Console
            </p>
            <p className="text-[11px] font-mono text-orange-300 truncate">
              Operasional &amp; Gudang
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup sidebar"
            className="lg:hidden p-1.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-colors cursor-pointer ${
                  active
                    ? 'bg-orange-700 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.count !== undefined && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active
                        ? 'text-orange-100'
                        : item.alert
                        ? 'text-amber-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Store Return Action */}
        <div className="p-3 border-t border-slate-800 space-y-2 shrink-0">
          <div className="px-3 py-2">
            <p className="text-xs font-semibold text-white truncate">Admin Atelier</p>
            <p className="text-[11px] font-mono text-slate-400 truncate">Senopati · Jakarta</p>
          </div>
          <button
            type="button"
            onClick={onReturnToStore}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <span>Lihat Storefront</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Breadcrumb Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu navigasi admin"
              className="lg:hidden p-2 -ml-2 text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap">Admin</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 truncate">{meta.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onReturnToStore}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Buka Toko</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onQuickAddProduct}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-orange-700 hover:bg-orange-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>+ Tambah Produk</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <div className="mb-6">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {meta.label}
            </h1>
            <p className="mt-1 text-sm text-slate-500">{meta.subtitle}</p>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
