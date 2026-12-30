import { ArrowRight, Clock, ShieldCheck, Truck } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/seed';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onExplore: () => void;
  onTrackOrder: () => void;
}

export function HeroSection({ onExplore, onTrackOrder }: HeroSectionProps) {
  return (
    <section className="border-b border-[#E5E3DC] bg-[#FAFAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Editorial copy column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2 lg:py-6">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#625E58] mb-5">
                Atelier Kebaya Modern · Jakarta Selatan
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.1] tracking-tight text-[#1F1D1B] [text-wrap:balance] max-w-xl">
                Keanggunan kebaya modern untuk setiap perayaan.
              </h1>
              <p className="mt-6 text-base text-[#625E58] leading-relaxed max-w-lg">
                Rancangan renda Prancis, sutra organza, dan brokat pilihan yang dijahit
                halus di studio kami. Dilengkapi pembayaran otomatis serta pengiriman
                instan langsung ke pintu Anda hari ini.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onExplore}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] transition-colors rounded-xl cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] focus-visible:ring-offset-2"
                >
                  Lihat Koleksi
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onTrackOrder}
                  className="px-5 py-3.5 text-sm font-medium text-[#1F1D1B] border border-[#E5E3DC] bg-white hover:bg-[#F3F2EE] transition-colors rounded-xl cursor-pointer whitespace-nowrap shrink-0"
                >
                  Lacak Pesanan
                </button>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#E5E3DC] flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-4 gap-y-1.5 text-xs text-[#625E58]">
              <span>GoSend &amp; GrabExpress Instant</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>QRIS &amp; VA Otomatis</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>Gratis Ongkir Instan ≥ Rp 1.500.000</span>
            </div>
          </div>

          {/* Balanced portrait visual column */}
          <div className="lg:col-span-6">
            <div className="relative w-full aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[540px] bg-[#F3F2EE] overflow-hidden border border-[#E5E3DC]">
              <SafeImage
                src={HERO_IMAGE_URL}
                alt="Model mengenakan Kebaya Larasati Renda gading dengan kain batik tulis sogan"
                className="w-full h-full object-cover object-top"
                fallbackLabel="Kebaya Larasati Renda · Edisi Atelier"
              />
            </div>
          </div>
        </div>

        {/* Full-width quiet 4-column craft & logistics strip */}
        <div
          id="keunggulan"
          className="mt-10 pt-8 border-t border-[#E5E3DC] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 scroll-mt-24"
        >
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1F1D1B]">
              <Truck className="w-4 h-4 text-[#1B4D3E]" aria-hidden="true" />
              <span>Pengiriman Instan 1–2 Jam</span>
            </div>
            <p className="mt-1.5 text-xs text-[#625E58] leading-relaxed">
              Terintegrasi dengan GoSend, GrabExpress, dan Lalamove Mobil untuk area Jabodetabek.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1F1D1B]">
              <ShieldCheck className="w-4 h-4 text-[#1B4D3E]" aria-hidden="true" />
              <span>Pembayaran Otomatis</span>
            </div>
            <p className="mt-1.5 text-xs text-[#625E58] leading-relaxed">
              QRIS, BCA/Mandiri Virtual Account, GoPay, dan OVO terverifikasi tanpa unggah bukti.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1F1D1B]">
              <Clock className="w-4 h-4 text-[#1B4D3E]" aria-hidden="true" />
              <span>Siap Kirim Hari Ini</span>
            </div>
            <p className="mt-1.5 text-xs text-[#625E58] leading-relaxed">
              Pemesanan sebelum pukul 17.00 WIB langsung dikemas rapi dan dijemput kurir.
            </p>
          </div>
          <div>
            <div className="text-sm font-semibold text-[#1F1D1B]">
              Kotak Pelindung Atelier
            </div>
            <p className="mt-1.5 text-xs text-[#625E58] leading-relaxed">
              Setiap kebaya dikirim dalam kotak keras berlapis tisu bebas asam agar payet tetap rapi.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
