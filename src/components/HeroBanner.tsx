import React, { useState } from 'react';
import { ArrowDownRight, Globe2, Landmark, Search, ShieldCheck, X } from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../constants/defaults';

interface HeroBannerProps {
  greeting: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  activeLinksCount: number;
  totalModulesCount: number;
  sheetsConnected: boolean;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  greeting,
  searchQuery,
  onSearchChange,
  activeLinksCount,
  totalModulesCount,
  sheetsConnected,
}) => {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="beranda"
      className="relative overflow-hidden bg-[#0B1920] text-white border-b border-amber-500/30"
    >
      {/* Latar Belakang Arsitektural Gedung DPRD Kabupaten Jembrana */}
      {!imageError ? (
        <img
          src={HERO_BANNER_IMAGE}
          alt="Gedung Sekretariat DPRD Kabupaten Jembrana"
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#0B1920] via-[#13302A] to-[#0F172A] flex items-center justify-end pr-12 opacity-60"
        >
          <Landmark className="h-48 w-48 text-amber-500/20" />
        </div>
      )}

      {/* Layered Emerald-Slate & Subtle Gold Contrast Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#08151C]/95 via-[#0E2424]/82 to-[#0B1920]/72"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-16 h-72 w-72 rounded-full bg-emerald-600/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-10 h-64 w-64 rounded-full bg-amber-500/14 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          {/* Kolom Utama Ucapan & Pencarian Modul */}
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs sm:text-sm font-medium text-amber-400 tracking-wide">
              Ekosistem Layanan Digital Legislatif · Kabupaten Jembrana
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-white leading-tight [text-wrap:balance]">
              {greeting}, Selamat Datang di Portal Terpadu Satu Pintu
            </h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
              Pusat informasi dan layanan kesekretariatan terbuka bagi masyarakat dan jajaran
              kedewanan untuk mendukung persidangan, kepegawaian, perjalanan dinas, dan layanan
              tamu secara cepat, transparan, dan gratis tanpa perlu login.
            </p>

            {/* Kotak Pencarian Cepat Modul */}
            <div className="pt-2 max-w-xl">
              <label htmlFor="quick-module-search" className="sr-only">
                Cari modul layanan
              </label>
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="quick-module-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Cari modul layanan (E-Risalah, SIMPEG, SPPD, Me-Tamiu)..."
                  className="w-full min-h-[46px] pl-10 pr-10 py-2.5 rounded-lg bg-white text-slate-900 placeholder:text-slate-500 text-sm border border-slate-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 p-1.5 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Panel Informasi Akses Publik Terbuka */}
          <div className="lg:col-span-4 flex flex-col lg:items-end justify-end">
            <div className="w-full lg:max-w-sm rounded-xl bg-[#0D2126]/85 border border-amber-400/25 p-4 sm:p-5 backdrop-blur-md shadow-[0_12px_36px_-16px_rgba(0,0,0,0.55)] space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-medium text-amber-400">
                    Portal Publik · Akses Terbuka
                  </div>
                  <div className="text-sm font-semibold text-white">
                    Layanan Gratis Tanpa Login
                  </div>
                </div>
                <Globe2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
              </div>

              <div className="space-y-2 text-xs text-slate-300 border-t border-slate-700/70 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <span>Katalog Layanan Utama</span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {totalModulesCount} Modul
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Tautan Aplikasi Eksternal</span>
                  <span className="font-mono font-semibold text-amber-300 tabular-nums">
                    {activeLinksCount > 0 ? `${activeLinksCount} Aktif` : 'Portal Terpadu'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Sumber Data Statistik</span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{sheetsConnected ? 'Google Sheets Live' : 'Publik Terpadu'}</span>
                  </span>
                </div>
              </div>

              <a
                href="#modul"
                className="inline-flex items-center justify-center gap-2 w-full min-h-[40px] px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#0F172A] text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Jelajahi 4 Layanan Utama</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

