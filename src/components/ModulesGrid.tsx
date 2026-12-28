import React from 'react';
import {
  ArrowUpRight,
  BookOpenCheck,
  Briefcase,
  Eye,
  FileText,
  SearchX,
  Users,
} from 'lucide-react';
import { MODULE_CATALOG } from '../constants/defaults';
import { KpiStats, ModuleConfig, ModuleId, ModuleOpenMode } from '../types/portal';

interface ModulesGridProps {
  searchQuery: string;
  onResetSearch: () => void;
  moduleSettings: Record<ModuleId, { url: string; openMode: ModuleOpenMode }>;
  stats: KpiStats;
  spotlightModuleId?: ModuleId | null;
  onLaunchModule: (module: ModuleConfig & { url: string; openMode: ModuleOpenMode }) => void;
}

const MODULE_ICONS: Record<ModuleId, React.ComponentType<{ className?: string }>> = {
  'e-risalah': FileText,
  simpeg: Users,
  sppd: Briefcase,
  'me-tamiu': BookOpenCheck,
};

export const ModulesGrid: React.FC<ModulesGridProps> = ({
  searchQuery,
  onResetSearch,
  moduleSettings,
  stats,
  spotlightModuleId = null,
  onLaunchModule,
}) => {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const mergedModules = MODULE_CATALOG.map((mod) => {
    const custom = moduleSettings[mod.id];
    return {
      ...mod,
      url: custom?.url?.trim() ?? '',
      openMode: custom?.openMode ?? 'new_tab',
    };
  });

  const filteredModules = normalizedQuery
    ? mergedModules.filter(
        (m) =>
          m.name.toLowerCase().includes(normalizedQuery) ||
          m.description.toLowerCase().includes(normalizedQuery) ||
          m.shortCategory.toLowerCase().includes(normalizedQuery) ||
          m.sheetName.toLowerCase().includes(normalizedQuery)
      )
    : mergedModules;

  return (
    <section id="modul" aria-labelledby="modul-heading" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2
            id="modul-heading"
            className="text-xl sm:text-2xl font-semibold text-[#0F172A] tracking-tight"
          >
            Layanan Utama Terintegrasi
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Akses satu pintu untuk empat aplikasi operasional Sekretariat DPRD Kabupaten Jembrana.
          </p>
        </div>
        {normalizedQuery && (
          <div className="text-xs sm:text-sm text-slate-600">
            Menampilkan <span className="font-semibold text-[#0F172A] tabular-nums">{filteredModules.length}</span> dari 4 modul
          </div>
        )}
      </div>

      {filteredModules.length === 0 ? (
        <div className="rounded-xl bg-white/92 backdrop-blur-sm border border-stone-200/90 p-10 text-center space-y-3 shadow-[0_8px_30px_-16px_rgba(15,23,42,0.12)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[#0F172A]">
              Modul tidak ditemukan
            </h3>
            <p className="text-sm text-slate-600">
              Tidak ada layanan yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetSearch}
            className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Tampilkan Semua Modul
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {filteredModules.map((mod, idx) => {
            const Icon = MODULE_ICONS[mod.id];
            const hasUrl = Boolean(mod.url);
            const recordCount = stats[mod.sheetName];

            const isSpotlighted = spotlightModuleId === mod.id;

            return (
              <article
                key={mod.id}
                data-spotlight={isSpotlighted ? 'true' : 'false'}
                className={`flex flex-col justify-between rounded-xl p-6 transition-all duration-[1400ms] ease-in-out border ${
                  isSpotlighted
                    ? 'bg-white border-amber-500/75 ring-2 ring-amber-400/30 -translate-y-0.5 shadow-[0_18px_40px_-16px_rgba(20,83,45,0.24)]'
                    : 'bg-white/95 border-stone-200/90 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.14)] hover:bg-white hover:border-amber-500/60 hover:shadow-[0_14px_34px_-18px_rgba(20,83,45,0.2)]'
                }`}
              >
                <div className="space-y-4">
                  {/* Baris Kicker Teks Tanpa Pill & Ikon */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span className="font-mono font-medium text-amber-700">
                          0{idx + 1}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{mod.shortCategory}</span>
                        <span aria-hidden="true">·</span>
                        <span className={hasUrl ? 'text-emerald-700 font-medium' : 'text-slate-600 font-medium'}>
                          {hasUrl ? 'Tautan Aktif' : 'Informasi Layanan'}
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-semibold text-[#0F172A] leading-snug">
                        {mod.name}
                      </h3>
                    </div>

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F2426] to-[#14532D] text-amber-300 shadow-sm">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>
                      Akses:{' '}
                      <strong className="font-medium text-slate-700">
                        {hasUrl
                          ? mod.openMode === 'iframe'
                            ? 'Pratinjau Portal'
                            : 'Tab Baru'
                          : 'Layanan Publik'}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {recordCount.toLocaleString('id-ID')} entri
                    </span>
                  </div>

                  {hasUrl && mod.openMode === 'new_tab' ? (
                    <a
                      href={mod.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      <span>Buka Aplikasi</span>
                      <ArrowUpRight className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onLaunchModule(mod)}
                      className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      <span>{hasUrl ? 'Buka Aplikasi' : 'Detail Layanan'}</span>
                      {mod.openMode === 'iframe' && hasUrl ? (
                        <Eye className="h-4 w-4 text-amber-400" aria-hidden="true" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4 text-amber-400" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
