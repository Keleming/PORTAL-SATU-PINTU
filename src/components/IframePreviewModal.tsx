import React from 'react';
import { ExternalLink, Info, X } from 'lucide-react';
import { ModuleConfig } from '../types/portal';

interface IframePreviewModalProps {
  module: (ModuleConfig & { url: string }) | null;
  onClose: () => void;
}

export const IframePreviewModal: React.FC<IframePreviewModalProps> = ({ module, onClose }) => {
  if (!module) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/75 backdrop-blur-xs p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="iframe-preview-title"
    >
      <div className="flex-1 flex flex-col w-full max-w-7xl mx-auto rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3 bg-[#0F172A] text-white border-b border-amber-500/30">
          <div className="min-w-0">
            <h2 id="iframe-preview-title" className="text-sm sm:text-base font-semibold truncate">
              {module.name}
            </h2>
            <p className="text-xs text-slate-300 truncate">{module.url}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={module.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#1E293B] hover:bg-slate-800 border border-slate-700 text-xs sm:text-sm font-medium text-amber-400 transition-colors whitespace-nowrap"
            >
              <span>Tab Baru</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau modul"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 px-4 sm:px-6 py-2 bg-slate-100 border-b border-slate-200 text-xs text-slate-600">
          <Info className="h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />
          <span>
            Jika aplikasi tujuan tidak tampil karena kebijakan keamanan peramban (X-Frame-Options),
            gunakan tombol <strong>Tab Baru</strong> di kanan atas.
          </span>
        </div>

        <div className="flex-1 bg-slate-50 relative">
          <iframe
            src={module.url}
            title={module.name}
            className="w-full h-full border-0"
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
          />
        </div>
      </div>
    </div>
  );
};
