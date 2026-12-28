import React, { useState } from 'react';
import { CloudCheck, Globe2, Landmark, Settings } from 'lucide-react';
import { PEMKAB_LOGO_IMAGE } from '../constants/defaults';
import { ConnectionMode } from '../types/portal';
import { WitaClockSnapshot } from '../utils/witaTime';

interface HeaderProps {
  wita: WitaClockSnapshot;
  connectionMode: ConnectionMode;
  driveConnected: boolean;
  onOpenSettings: () => void;
  onStatusClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  wita,
  connectionMode,
  driveConnected,
  onOpenSettings,
  onStatusClick,
}) => {
  const isOnlineSheets = connectionMode === 'connected';
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0B1920]/95 backdrop-blur-md text-white border-b border-amber-400/35 shadow-[0_6px_24px_-12px_rgba(0,0,0,0.45)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 py-2.5 sm:py-3">
          {/* Identitas Instansi dengan Logo Resmi Pemkab Jembrana */}
          <a
            href="#beranda"
            className="flex items-center gap-3 sm:gap-3.5 min-w-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg"
          >
            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center">
              {!logoFailed ? (
                <img
                  src={PEMKAB_LOGO_IMAGE}
                  alt="Lambang Pemerintah Kabupaten Jembrana"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="h-full w-full object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg bg-[#1E293B] border border-amber-500/40 text-amber-400">
                  <Landmark className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-bold tracking-wide text-white truncate">
                PORTAL TERPADU
              </div>
              <div className="text-xs sm:text-sm text-slate-200/90 truncate">
                Sekretariat DPRD Kabupaten Jembrana
              </div>
            </div>
          </a>

          {/* Jam WITA, Status Koneksi & Pengaturan Sistem */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            {/* Jam & Tanggal Real-Time WITA (Desktop) */}
            <div className="hidden lg:flex flex-col items-end text-right border-r border-slate-700/80 pr-5">
              <span className="text-xs text-slate-300 whitespace-nowrap">
                {wita.dateFormatted}
              </span>
              <span className="font-mono text-sm font-semibold text-amber-400 tabular-nums whitespace-nowrap">
                {wita.timeFormatted}
              </span>
            </div>

            {/* Indikator Status Portal Publik */}
            <button
              type="button"
              onClick={onStatusClick}
              title={
                driveConnected
                  ? 'Portal Publik aktif · Google Drive Admin terhubung'
                  : 'Portal Publik terbuka · Gratis diakses tanpa login'
              }
              className={`hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                isOnlineSheets
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-950/80'
                  : 'bg-slate-800/80 border-emerald-500/35 text-emerald-300 hover:bg-slate-800'
              }`}
            >
              {isOnlineSheets ? (
                <CloudCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              ) : (
                <Globe2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              )}
              <span>
                {isOnlineSheets ? 'Sheets Publik Live' : 'Portal Publik'}
              </span>
            </button>

            {/* Tombol Pengaturan Sistem */}
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Pengaturan Sistem"
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-3 sm:px-4 py-2 rounded-lg bg-[#1E293B] hover:bg-slate-800 border border-slate-700 hover:border-amber-500/50 text-slate-100 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <Settings className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Pengaturan Sistem</span>
            </button>
          </div>
        </div>

        {/* Baris Status Ringkas Mobile & Tablet */}
        <div className="flex lg:hidden items-center justify-between gap-2 pb-2.5 pt-1 border-t border-slate-800/80 text-xs">
          <div className="flex items-center gap-1.5 text-slate-300 truncate">
            <span className="truncate">{wita.dateCompact}</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="font-mono font-medium text-amber-400 tabular-nums whitespace-nowrap">
              {wita.timeFormatted}
            </span>
          </div>
          <button
            type="button"
            onClick={onStatusClick}
            className="md:hidden inline-flex items-center gap-1.5 font-medium whitespace-nowrap shrink-0 text-emerald-300"
          >
            {isOnlineSheets ? (
              <CloudCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Globe2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            )}
            <span>{isOnlineSheets ? 'Sheets Live' : 'Portal Publik'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
