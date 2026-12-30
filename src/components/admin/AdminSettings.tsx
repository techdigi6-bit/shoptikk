import { useState } from 'react';
import { Download, RotateCcw, Save } from 'lucide-react';
import { Order, Product, StoreSettings } from '../../types/store';
import { ordersToCsv, productsToCsv } from '../../utils/admin';

interface AdminSettingsProps {
  settings: StoreSettings;
  products: Product[];
  orders: Order[];
  onSaveSettings: (next: StoreSettings) => void;
  onResetDemoData: () => void;
}

function downloadCsvFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function AdminSettings({
  settings,
  products,
  orders,
  onSaveSettings,
  onResetDemoData,
}: AdminSettingsProps) {
  const [draft, setDraft] = useState<StoreSettings>(settings);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...draft,
      storeName: draft.storeName.trim() || 'Sari & Sutera',
      freeShippingThreshold: Math.max(0, Math.round(Number(draft.freeShippingThreshold) || 0)),
    });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-7 bg-white border border-slate-200 rounded-md p-6 space-y-5"
      >
        <div className="pb-4 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900">Profil &amp; Aturan Toko</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Perubahan langsung disinkronkan ke footer storefront, tas belanja, dan checkout.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-store-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Butik
            </label>
            <input
              id="set-store-name"
              type="text"
              value={draft.storeName}
              onChange={(e) => setDraft({ ...draft, storeName: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="set-wa" className="block text-xs font-semibold text-slate-700 mb-1">
              WhatsApp Layanan Pelanggan
            </label>
            <input
              id="set-wa"
              type="text"
              value={draft.whatsappSupport}
              onChange={(e) => setDraft({ ...draft, whatsappSupport: e.target.value })}
              className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="set-address" className="block text-xs font-semibold text-slate-700 mb-1">
              Alamat Titik Pickup Kurir Instan
            </label>
            <textarea
              id="set-address"
              rows={2}
              value={draft.pickupAddress}
              onChange={(e) => setDraft({ ...draft, pickupAddress: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="set-hours" className="block text-xs font-semibold text-slate-700 mb-1">
              Jam Operasional
            </label>
            <input
              id="set-hours"
              type="text"
              value={draft.operatingHours}
              onChange={(e) => setDraft({ ...draft, operatingHours: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="set-threshold" className="block text-xs font-semibold text-slate-700 mb-1">
              Gratis Ongkir Instan Mulai (Rp)
            </label>
            <input
              id="set-threshold"
              type="number"
              min={0}
              step={50000}
              value={draft.freeShippingThreshold}
              onChange={(e) =>
                setDraft({ ...draft, freeShippingThreshold: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={draft.autoVerifyPayments}
            onChange={(e) => setDraft({ ...draft, autoVerifyPayments: e.target.checked })}
            className="accent-orange-700"
          />
          <span>Aktifkan verifikasi pembayaran otomatis (QRIS / Virtual Account / E-Wallet)</span>
        </label>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 rounded-xl cursor-pointer"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>Simpan Pengaturan</span>
          </button>
        </div>
      </form>

      <div className="xl:col-span-5 space-y-6">
        <section className="bg-white border border-slate-200 rounded-md p-6 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Ekspor Laporan CSV</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Unduh cadangan katalog produk atau rekap pesanan untuk pembukuan.
            </p>
          </div>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => downloadCsvFile('katalog-sari-sutera.csv', productsToCsv(products))}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl cursor-pointer"
            >
              <span>Ekspor Data Produk ({products.length} SKU)</span>
              <Download className="w-4 h-4 text-orange-700" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => downloadCsvFile('pesanan-sari-sutera.csv', ordersToCsv(orders))}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl cursor-pointer"
            >
              <span>Ekspor Riwayat Pesanan ({orders.length} order)</span>
              <Download className="w-4 h-4 text-orange-700" aria-hidden="true" />
            </button>
          </div>
        </section>

        <section className="bg-white border border-rose-200 rounded-md p-6 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-rose-700">Reset Data Simulasi</h2>
            <p className="text-xs text-slate-500 mt-1">
              Mengembalikan seluruh katalog produk, pesanan, dan pengaturan toko ke kondisi awal demo.
            </p>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
              >
                Ya, Reset Sekarang
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset ke Data Awal</span>
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
