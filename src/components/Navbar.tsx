import { useState } from 'react';
import { LayoutDashboard, Menu, ShoppingBag, X } from 'lucide-react';
import { AppView } from '../types/store';

interface NavbarProps {
  currentView: AppView;
  cartCount: number;
  onNavigate: (view: AppView, anchor?: string) => void;
  onOpenCart: () => void;
}

export function Navbar({ currentView, cartCount, onNavigate, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view: AppView, anchor?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, anchor);
  };

  const linkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
      active
        ? 'text-[#1F1D1B] border-b border-[#1B4D3E]'
        : 'text-[#625E58] hover:text-[#1F1D1B] border-b border-transparent hover:border-[#E5E3DC]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF8]/95 backdrop-blur-sm border-b border-[#E5E3DC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#1F1D1B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] rounded-xl"
        >
          Sari &amp; Sutera
        </button>

        {/* Zone 2: Concise single-line customer navigation links */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Navigasi utama">
          <button
            type="button"
            onClick={() => handleNav('home', 'koleksi')}
            className={linkClass(currentView === 'home')}
          >
            Koleksi
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'keunggulan')}
            className={linkClass(false)}
          >
            Pengiriman
          </button>
          <button
            type="button"
            onClick={() => handleNav('tracking')}
            className={linkClass(currentView === 'tracking')}
          >
            Lacak Pesanan
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'tentang')}
            className={linkClass(false)}
          >
            Atelier
          </button>
        </nav>

        {/* Zone 3: Action buttons (Tas & Admin) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Buka tas belanja (${cartCount} item)`}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] transition-colors rounded-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">Tas ({cartCount})</span>
          </button>

          <a
            href="#/admin"
            onClick={(e) => {
              e.preventDefault();
              handleNav('admin');
            }}
            aria-label="Buka Dashboard Admin"
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-orange-700 hover:bg-orange-800 transition-colors rounded-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Admin</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 text-[#1F1D1B] hover:bg-[#F3F2EE] rounded-xl cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <nav
          className="md:hidden border-t border-[#E5E3DC] bg-[#FAFAF8] px-4 py-4 flex flex-col gap-1"
          aria-label="Navigasi seluler"
        >
          <button
            type="button"
            onClick={() => handleNav('home', 'koleksi')}
            className="text-left py-3 px-2 text-sm font-medium text-[#1F1D1B] hover:bg-[#F3F2EE] rounded-xl cursor-pointer"
          >
            Koleksi
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'keunggulan')}
            className="text-left py-3 px-2 text-sm font-medium text-[#1F1D1B] hover:bg-[#F3F2EE] rounded-xl cursor-pointer"
          >
            Pengiriman Instan
          </button>
          <button
            type="button"
            onClick={() => handleNav('tracking')}
            className="text-left py-3 px-2 text-sm font-medium text-[#1F1D1B] hover:bg-[#F3F2EE] rounded-xl cursor-pointer"
          >
            Lacak Pesanan
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'tentang')}
            className="text-left py-3 px-2 text-sm font-medium text-[#1F1D1B] hover:bg-[#F3F2EE] rounded-xl cursor-pointer"
          >
            Atelier &amp; Kontak
          </button>
        </nav>
      )}
    </header>
  );
}
