import React from 'react';
import { Building2, Clock, FileCheck2, Landmark, Settings, X } from 'lucide-react';
import { ModuleConfig } from '../types/portal';

interface ModuleUnconfiguredModalProps {
  module: (ModuleConfig & { recordCount?: number }) | null;
  onClose: () => void;
  onOpenSettings: () => void;
}

export const ModuleUnconfiguredModal: React.FC<ModuleUnconfiguredModalProps> = ({
  module,
  onClose,
  onOpenSettings,
}) => {
  if (!module) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="module-unconfigured-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#0F172A] text-white border-b border-amber-500/30">
          <div className="flex items-center gap-2.5 min-w-0">
            <Landmark className="h-5 w-5 text-amber-400 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-amber-400 uppercase tracking-wider">
                {module.shortCategory}
              </p>
              <h2 id="module-unconfigured-title" className="text-base font-semibold truncate">
                {module.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup informasi layanan"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-700 leading-relaxed">
            {module.description}
          </p>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3 text-xs sm:text-sm">
            {typeof module.recordCount === 'number' && (
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
                <span className="flex items-center gap-2 text-slate-600">
                  <FileCheck2 className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
                  <span>Data Tercatat (Sheet {module.sheetName})</span>
                </span>
                <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                  {module.recordCount.toLocaleString('id-ID')} entri
                </span>
              </div>
            )}

            <div className="flex items-start gap-2.5 text-slate-700">
              <Clock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-semibold text-[#0F172A]">Jam Pelayanan Publik:</span>{' '}
                Senin – Kamis (08.00 – 15.30 WITA), Jumat (08.00 – 13.00 WITA).
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-slate-700">
              <Building2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-semibold text-[#0F172A]">Lokasi Layanan:</span>{' '}
                Sekretariat DPRD Kabupaten Jembrana, Jl. Surapati No. 3, Negara, Bali.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kelola Tautan Aplikasi (Admin)</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
