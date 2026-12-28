import React from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  Briefcase,
  FileText,
  RefreshCw,
  Users,
} from 'lucide-react';
import { ConnectionMode, KpiStats } from '../types/portal';
import { formatWitaTimestamp } from '../utils/witaTime';

interface KpiStatsGridProps {
  stats: KpiStats;
  isRefreshing: boolean;
  lastSyncAt: string | null;
  connectionMode: ConnectionMode;
  syncError: string | null;
  onRefresh: () => void;
}

interface KpiItem {
  key: keyof KpiStats;
  label: string;
  sheetName: string;
  unit: string;
  icon: React.ComponentType<{ className?: string }>;
}

const KPI_ITEMS: KpiItem[] = [
  {
    key: 'E_Risalah',
    label: 'Agenda & Risalah Rapat',
    sheetName: 'E_Risalah',
    unit: 'Dokumen tercatat',
    icon: FileText,
  },
  {
    key: 'SIMPEG',
    label: 'Usulan KGB/KP Aktif',
    sheetName: 'SIMPEG',
    unit: 'Usulan pegawai',
    icon: Users,
  },
  {
    key: 'SPPD',
    label: 'Perjalanan Dinas SPPD',
    sheetName: 'SPPD',
    unit: 'Berkas perjalanan',
    icon: Briefcase,
  },
  {
    key: 'Buku_Tamu',
    label: 'Kunjungan Tamu Tercatat',
    sheetName: 'Buku_Tamu',
    unit: 'Kunjungan & audiensi',
    icon: BookOpenCheck,
  },
];

export const KpiStatsGrid: React.FC<KpiStatsGridProps> = ({
  stats,
  isRefreshing,
  lastSyncAt,
  connectionMode,
  syncError,
  onRefresh,
}) => {
  return (
    <section aria-labelledby="kpi-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2
            id="kpi-heading"
            className="text-xl sm:text-2xl font-semibold text-[#0F172A] tracking-tight"
          >
            Ringkasan Statistik Layanan
          </h2>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600 mt-1">
            <span>
              {connectionMode === 'connected'
                ? 'Tersinkronisasi langsung dengan Google Sheets Publik'
                : 'Statistik Layanan Portal Publik Terpadu'}
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              Pembaruan: {formatWitaTimestamp(lastSyncAt)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-60 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <RefreshCw
            className={`h-4 w-4 text-amber-400 ${isRefreshing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isRefreshing ? 'Menyegarkan...' : 'Segarkan Data'}</span>
        </button>
      </div>

      {syncError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <span className="font-medium">Info Sinkronisasi Google Sheets: </span>
            <span>{syncError}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {KPI_ITEMS.map((item) => {
          const Icon = item.icon;
          const value = stats[item.key];

          return (
            <article
              key={item.key}
              className="rounded-xl bg-white border border-slate-200 p-5 transition-colors hover:border-slate-300"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-medium text-slate-500 truncate">
                    Sheet {item.sheetName}
                  </p>
                  <h3 className="text-sm font-semibold text-[#0F172A] leading-snug">
                    {item.label}
                  </h3>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
                  <Icon className="h-5 w-5 text-amber-600" aria-hidden="true" />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between gap-2">
                {isRefreshing ? (
                  <div
                    aria-label="Memuat statistik"
                    className="h-9 w-20 rounded-md bg-slate-200 animate-pulse"
                  />
                ) : (
                  <span className="font-mono text-3xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
                    {value.toLocaleString('id-ID')}
                  </span>
                )}
                <span className="text-xs text-slate-500 whitespace-nowrap">{item.unit}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
