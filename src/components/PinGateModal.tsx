import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Lock, ShieldAlert, X } from 'lucide-react';

interface PinGateModalProps {
  isOpen: boolean;
  expectedPin: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const PinGateModal: React.FC<PinGateModalProps> = ({
  isOpen,
  expectedPin,
  onClose,
  onSuccess,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPinInput('');
      setErrorMsg('');
      setShowPin(false);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === expectedPin) {
      setErrorMsg('');
      onSuccess();
    } else {
      setErrorMsg('Sandi keamanan tidak sesuai. Silakan periksa kembali.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#0F172A] text-white border-b border-amber-500/30">
          <div className="flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <h2 id="pin-modal-title" className="text-base font-semibold">
              Otorisasi Pengaturan Sistem
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog PIN"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <p className="text-sm text-slate-600 leading-relaxed">
            Masukkan PIN keamanan administrator untuk membuka konfigurasi Google Drive, sinkronisasi
            Google Sheets, profil Kata Pengantar, dan tautan modul layanan.
          </p>

          <div className="space-y-2">
            <label htmlFor="security-pin-input" className="block text-xs font-semibold text-slate-700">
              Sandi Keamanan Administrator
            </label>
            <div className="relative flex items-center">
              <input
                ref={inputRef}
                id="security-pin-input"
                type={showPin ? 'text' : 'password'}
                autoComplete="off"
                maxLength={32}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Masukkan sandi keamanan"
                className="w-full min-h-[46px] pl-4 pr-11 py-2.5 rounded-lg border border-slate-300 bg-slate-50 font-mono text-base tracking-wide text-[#0F172A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-label={showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                className="absolute right-2.5 p-2 rounded-md text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                {showPin ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-800"
            >
              <ShieldAlert className="h-4 w-4 text-red-600 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Buka Pengaturan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
