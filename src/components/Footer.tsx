import { LayoutDashboard } from 'lucide-react';
import { AppView, StoreSettings } from '../types/store';

interface FooterProps {
  settings: StoreSettings;
  onNavigate: (view: AppView, anchor?: string) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  return (
    <footer id="tentang" className="border-t border-[#E5E3DC] bg-[#F3F2EE]/60 mt-16 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <p className="font-serif text-xl font-semibold text-[#1F1D1B]">{settings.storeName}</p>
            <p className="mt-3 text-sm text-[#625E58] leading-relaxed max-w-sm">
              Butik kebaya wanita modern berbasis di Jakarta Selatan. Mengutamakan
              detail jahitan tangan, kenyamanan bahan, dan pengiriman cepat hari yang sama.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#1F1D1B]">Navigasi Pelanggan</p>
            <ul className="mt-3 space-y-2 text-sm text-[#625E58]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'koleksi')}
                  className="hover:text-[#1F1D1B] cursor-pointer"
                >
                  Koleksi Kebaya
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'keunggulan')}
                  className="hover:text-[#1F1D1B] cursor-pointer"
                >
                  Layanan Pengiriman Instan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tracking')}
                  className="hover:text-[#1F1D1B] cursor-pointer"
                >
                  Lacak Pesanan
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#1F1D1B]">Atelier &amp; Pengiriman</p>
            <p className="mt-3 text-sm text-[#625E58] leading-relaxed">
              {settings.pickupAddress}
            </p>
            <p className="mt-2 text-xs text-[#625E58]">
              {settings.operatingHours} · WhatsApp {settings.whatsappSupport}
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E5E3DC] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#625E58]">
          <span>© 2026 {settings.storeName}. Seluruh hak cipta dilindungi.</span>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <span>Pembayaran otomatis terenkripsi · QRIS · Virtual Account · E-Wallet</span>
            <a
              href="#/admin"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('admin');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1F1D1B] bg-white border border-[#E5E3DC] hover:border-[#1F1D1B]/40 hover:bg-[#FAFAF8] rounded-xl transition-colors whitespace-nowrap"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-[#1B4D3E]" aria-hidden="true" />
              <span>Dashboard Admin</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
