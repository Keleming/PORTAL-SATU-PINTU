import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudDownload,
  CloudUpload,
  Code2,
  Copy,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Globe2,
  KeyRound,
  LayoutGrid,
  Link2,
  LogOut,
  RotateCcw,
  Save,
  Share2,
  UserCircle2,
  X,
} from 'lucide-react';
import { DEFAULT_SEKWAN_PHOTO, DRIVE_DB_FILENAME, MODULE_CATALOG } from '../constants/defaults';
import { APPS_SCRIPT_TEMPLATE } from '../services/googleWorkspace';
import { ModuleId, ModuleOpenMode, PortalSettings } from '../types/portal';
import { buildPublicShareUrl } from '../utils/publicConfig';
import { formatWitaTimestamp } from '../utils/witaTime';
import { GoogleSignInButton } from './GoogleSignInButton';

type SettingsTab = 'database' | 'sambutan' | 'modul' | 'publish';

interface SettingsModalProps {
  isOpen: boolean;
  settings: PortalSettings;
  lastUpdatedAt: string;
  driveConnected: boolean;
  driveFileId: string | null;
  userEmail: string | null;
  userName: string | null;
  isSigningIn: boolean;
  isDriveBusy: boolean;
  onClose: () => void;
  onSaveSettings: (next: PortalSettings) => void;
  onGoogleSignIn: () => void;
  onGoogleLogout: () => void;
  onRequestPullDrive: () => void;
  onRequestPushDrive: (draftSettings: PortalSettings) => void;
  onRequestCreateMasterSheet: (draftSettings: PortalSettings) => void;
  onDownloadBackup: () => void;
  onDownloadPublicConfig: (draftSettings: PortalSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  lastUpdatedAt,
  driveConnected,
  driveFileId,
  userEmail,
  userName,
  isSigningIn,
  isDriveBusy,
  onClose,
  onSaveSettings,
  onGoogleSignIn,
  onGoogleLogout,
  onRequestPullDrive,
  onRequestPushDrive,
  onRequestCreateMasterSheet,
  onDownloadBackup,
  onDownloadPublicConfig,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('database');
  const [draft, setDraft] = useState<PortalSettings>(settings);
  const [pinError, setPinError] = useState('');
  const [showAppsScriptCode, setShowAppsScriptCode] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
      setPinError('');
    }
  }, [isOpen, settings]);

  useEffect(() => {
    if (isOpen) {
      setActiveTab('database');
      setShowAppsScriptCode(false);
      setCopiedScript(false);
      setCopiedShareUrl(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const publicShareUrl =
    typeof window !== 'undefined'
      ? buildPublicShareUrl(window.location.origin, window.location.pathname, draft)
      : '';

  const handleCopyShareUrl = async () => {
    if (!publicShareUrl) return;
    try {
      await navigator.clipboard.writeText(publicShareUrl);
      setCopiedShareUrl(true);
      window.setTimeout(() => setCopiedShareUrl(false), 2500);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  const handleCopyAppsScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_TEMPLATE);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  const updateModule = (
    id: ModuleId,
    field: 'url' | 'openMode',
    value: string | ModuleOpenMode
  ) => {
    setDraft((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        [id]: {
          ...prev.modules[id],
          [field]: value,
        },
      },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.securityPin.trim().length < 4) {
      setActiveTab('modul');
      setPinError('PIN keamanan minimal terdiri dari 4 karakter.');
      return;
    }
    setPinError('');
    onSaveSettings({
      ...draft,
      appsScriptUrl: draft.appsScriptUrl.trim(),
      spreadsheetId: draft.spreadsheetId.trim(),
      secretaryName: draft.secretaryName.trim() || 'Sekretaris DPRD Kabupaten Jembrana',
      secretaryTitle: draft.secretaryTitle.trim() || 'Sekretariat DPRD Kabupaten Jembrana',
      secretaryPhotoUrl: draft.secretaryPhotoUrl.trim() || DEFAULT_SEKWAN_PHOTO,
      securityPin: draft.securityPin.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="flex flex-col w-full max-w-3xl max-h-[92vh] rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        {/* Header Modal */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-[#0F172A] text-white border-b border-amber-500/30 shrink-0">
          <div>
            <h2 id="settings-modal-title" className="text-base sm:text-lg font-semibold">
              Pengaturan Sistem Portal
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Konfigurasi basis data Google Drive, sinkronisasi Google Sheets, dan modul layanan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan sistem"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigasi Tab */}
        <div className="px-5 sm:px-6 pt-3 bg-slate-50 border-b border-slate-200 shrink-0 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            <button
              type="button"
              onClick={() => setActiveTab('database')}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'database'
                  ? 'border-amber-600 text-[#0F172A]'
                  : 'border-transparent text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Database className="h-4 w-4" aria-hidden="true" />
              <span>Database & Sinkronisasi</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sambutan')}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'sambutan'
                  ? 'border-amber-600 text-[#0F172A]'
                  : 'border-transparent text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <UserCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Profil Kata Pengantar</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('modul')}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'modul'
                  ? 'border-amber-600 text-[#0F172A]'
                  : 'border-transparent text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>4 Modul & PIN</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('publish')}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'publish'
                  ? 'border-amber-600 text-[#0F172A]'
                  : 'border-transparent text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              <span>Publikasi Gratis</span>
            </button>
          </div>
        </div>

        {/* Isi Formulir */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            {activeTab === 'database' && (
              <div className="space-y-6">
                {/* Panel Google Drive */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                        <Cloud className="h-4 w-4 text-amber-600" aria-hidden="true" />
                        <span>Google Drive (Basis Data Utama)</span>
                      </div>
                      <p className="text-xs text-slate-600">
                        Berkas: <span className="font-mono text-slate-800">{DRIVE_DB_FILENAME}</span>
                        {driveFileId ? ' · Terdaftar di Google Drive' : ' · Belum disinkronkan'}
                      </p>
                    </div>

                    {driveConnected ? (
                      <button
                        type="button"
                        onClick={onGoogleLogout}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors self-start sm:self-auto cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Putuskan Akun</span>
                      </button>
                    ) : (
                      <GoogleSignInButton
                        onClick={onGoogleSignIn}
                        disabled={isSigningIn}
                        label={isSigningIn ? 'Menghubungkan...' : 'Sign in with Google'}
                      />
                    )}
                  </div>

                  {driveConnected && (
                    <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-slate-600">
                        Akun aktif: <strong className="text-[#0F172A]">{userName || userEmail}</strong>
                        {userEmail && userName && <span className="text-slate-500"> ({userEmail})</span>}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={onRequestPullDrive}
                          disabled={isDriveBusy}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-60 text-xs font-medium text-[#0F172A] transition-colors cursor-pointer"
                        >
                          <CloudDownload className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                          <span>Tarik dari Drive</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestPushDrive(draft)}
                          disabled={isDriveBusy}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-60 text-xs font-medium text-white transition-colors cursor-pointer"
                        >
                          <CloudUpload className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                          <span>Sinkronkan ke Drive</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Penyiapan Otomatis Google Spreadsheet Master */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                        <FileSpreadsheet className="h-4 w-4 text-amber-600" aria-hidden="true" />
                        <span>Penyiapan Otomatis Google Sheets (4 Tab)</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Belum punya Google Sheets atau URL Apps Script? Buat otomatis spreadsheet
                        master berisi tab <span className="font-mono">E_Risalah</span>,{' '}
                        <span className="font-mono">SIMPEG</span>,{' '}
                        <span className="font-mono">SPPD</span>, dan{' '}
                        <span className="font-mono">Buku_Tamu</span> langsung di Google Drive Anda.
                      </p>
                    </div>

                    {driveConnected ? (
                      <button
                        type="button"
                        onClick={() => onRequestCreateMasterSheet(draft)}
                        disabled={isDriveBusy}
                        className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-60 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <FileSpreadsheet className="h-4 w-4 text-amber-400" aria-hidden="true" />
                        <span>
                          {isDriveBusy ? 'Memproses...' : 'Buat Spreadsheet Otomatis'}
                        </span>
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-amber-800 whitespace-nowrap shrink-0">
                        Masuk Google di atas untuk membuat otomatis
                      </span>
                    )}
                  </div>

                  {draft.spreadsheetId.trim() && (
                    <div className="pt-2.5 border-t border-amber-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600">
                        Spreadsheet terhubung:{' '}
                        <span className="font-mono text-[#0F172A]">{draft.spreadsheetId.trim()}</span>
                      </span>
                      <a
                        href={`https://docs.google.com/spreadsheets/d/${encodeURIComponent(
                          draft.spreadsheetId.trim()
                        )}/edit`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:text-amber-900"
                      >
                        <span>Buka Spreadsheet</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </div>

                {/* Konfigurasi Google Apps Script & Google Sheets */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="apps-script-url"
                      className="block text-sm font-semibold text-[#0F172A]"
                    >
                      URL Google Apps Script (/exec)
                    </label>
                    <input
                      id="apps-script-url"
                      type="url"
                      value={draft.appsScriptUrl}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, appsScriptUrl: e.target.value }))
                      }
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Opsional bila sudah menggunakan Spreadsheet Otomatis di atas. Endpoint Web App
                      berguna agar statistik bisa dibaca oleh semua pengunjung tanpa harus login Google.
                    </p>

                    {/* Generator Skrip Apps Script Siap Salin */}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAppsScriptCode((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] hover:text-amber-700 transition-colors cursor-pointer"
                      >
                        <Code2 className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                        <span>Lihat &amp; Salin Kode Apps Script (Code.gs)</span>
                        {showAppsScriptCode ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>

                      {showAppsScriptCode && (
                        <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-900 text-slate-100 p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs text-slate-300">
                              1. Buka Spreadsheet &rarr; Ekstensi &rarr; Apps Script &rarr; Tempel kode
                              &rarr; Terapkan sebagai Aplikasi Web
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleCopyAppsScript()}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#0F172A] text-xs font-semibold transition-colors cursor-pointer"
                            >
                              {copiedScript ? (
                                <>
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Kode Tersalin</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Salin Kode</span>
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="max-h-56 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-200 border border-slate-800">
                            <code>{APPS_SCRIPT_TEMPLATE}</code>
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="spreadsheet-id"
                      className="block text-sm font-semibold text-[#0F172A]"
                    >
                      ID Google Spreadsheet (Sinkronisasi Langsung API)
                    </label>
                    <input
                      id="spreadsheet-id"
                      type="text"
                      value={draft.spreadsheetId}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, spreadsheetId: e.target.value }))
                      }
                      placeholder="Terisi otomatis saat klik Buat Spreadsheet Otomatis, atau tempel ID Sheet"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 font-mono text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Membaca langsung tab <span className="font-mono">E_Risalah</span>,{' '}
                      <span className="font-mono">SIMPEG</span>,{' '}
                      <span className="font-mono">SPPD</span>, dan{' '}
                      <span className="font-mono">Buku_Tamu</span>. Jika Google Sheet dibagikan ke{' '}
                      <em>&ldquo;Siapa saja yang memiliki link dapat melihat&rdquo;</em>, semua
                      pengunjung publik bisa melihat statistik terbaru secara otomatis tanpa login Google.
                    </p>
                  </div>
                </div>

                {/* Cadangan Otomatis localStorage */}
                <div className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                      <FileText className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      <span>Cadangan Otomatis Browser (localStorage)</span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      Tersimpan lokal terakhir: {formatWitaTimestamp(lastUpdatedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onDownloadBackup}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-[#0F172A] transition-colors shrink-0 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                    <span>Unduh Cadangan JSON</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'sambutan' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="secretary-name"
                      className="block text-sm font-semibold text-[#0F172A]"
                    >
                      Nama Sekretaris DPRD
                    </label>
                    <input
                      id="secretary-name"
                      type="text"
                      value={draft.secretaryName}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, secretaryName: e.target.value }))
                      }
                      placeholder="Sekretaris DPRD Kabupaten Jembrana"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="secretary-title"
                      className="block text-sm font-semibold text-[#0F172A]"
                    >
                      Keterangan Jabatan
                    </label>
                    <input
                      id="secretary-title"
                      type="text"
                      value={draft.secretaryTitle}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, secretaryTitle: e.target.value }))
                      }
                      placeholder="Sekretariat DPRD Kabupaten Jembrana"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="secretary-photo"
                      className="block text-sm font-semibold text-[#0F172A]"
                    >
                      URL Foto Profil Sekretaris DPRD
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          secretaryPhotoUrl: DEFAULT_SEKWAN_PHOTO,
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Gunakan Foto Bawaan</span>
                    </button>
                  </div>
                  <input
                    id="secretary-photo"
                    type="text"
                    value={draft.secretaryPhotoUrl}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, secretaryPhotoUrl: e.target.value }))
                    }
                    placeholder="https://... atau path foto resmi"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>

                <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="h-20 w-16 rounded-lg overflow-hidden border border-amber-500/30 bg-slate-200 shrink-0">
                    <img
                      src={draft.secretaryPhotoUrl.trim() || DEFAULT_SEKWAN_PHOTO}
                      alt="Pratinjau foto Sekretaris DPRD"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="text-sm font-semibold text-[#0F172A] truncate">
                      {draft.secretaryName || 'Sekretaris DPRD Kabupaten Jembrana'}
                    </div>
                    <div className="text-xs text-slate-600 truncate">
                      {draft.secretaryTitle || 'Sekretariat DPRD Kabupaten Jembrana'}
                    </div>
                    <div className="text-xs text-slate-500">
                      Pratinjau tampilan pada seksi Kata Pengantar.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'modul' && (
              <div className="space-y-5">
                <div className="space-y-4">
                  {MODULE_CATALOG.map((mod) => {
                    const current = draft.modules[mod.id];
                    return (
                      <div
                        key={mod.id}
                        className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/60"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-[#0F172A]">{mod.name}</h3>
                            <p className="text-xs text-slate-500">
                              Sheet statistik: <span className="font-mono">{mod.sheetName}</span>
                            </p>
                          </div>

                          {/* Pilihan Mode Buka */}
                          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/80 self-start sm:self-auto">
                            <button
                              type="button"
                              onClick={() => updateModule(mod.id, 'openMode', 'new_tab')}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                current.openMode === 'new_tab'
                                  ? 'bg-white text-[#0F172A] shadow-xs'
                                  : 'text-slate-600 hover:text-[#0F172A]'
                              }`}
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Tab Baru</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updateModule(mod.id, 'openMode', 'iframe')}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                current.openMode === 'iframe'
                                  ? 'bg-white text-[#0F172A] shadow-xs'
                                  : 'text-slate-600 hover:text-[#0F172A]'
                              }`}
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Pratinjau Iframe</span>
                            </button>
                          </div>
                        </div>

                        <div>
                          <label htmlFor={`mod-url-${mod.id}`} className="sr-only">
                            URL Aplikasi {mod.name}
                          </label>
                          <input
                            id={`mod-url-${mod.id}`}
                            type="url"
                            value={current.url}
                            onChange={(e) => updateModule(mod.id, 'url', e.target.value)}
                            placeholder={`https://... (URL aplikasi ${mod.name})`}
                            className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Ubah PIN Keamanan */}
                <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <label
                    htmlFor="config-security-pin"
                    className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]"
                  >
                    <KeyRound className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    <span>PIN / Sandi Keamanan Pengaturan Sistem</span>
                  </label>
                  <input
                    id="config-security-pin"
                    type="text"
                    maxLength={32}
                    value={draft.securityPin}
                    onChange={(e) => {
                      setDraft((prev) => ({ ...prev, securityPin: e.target.value }));
                      if (pinError) setPinError('');
                    }}
                    className="w-full sm:w-64 min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 font-mono text-sm tracking-wide text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                  {pinError && <p className="text-xs font-medium text-red-600">{pinError}</p>}
                  <p className="text-xs text-slate-500">
                    Minimal 4 karakter, mendukung kombinasi huruf dan angka.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'publish' && (
              <div className="space-y-5">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-950">
                    <Globe2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Portal Siap Publikasi Gratis (Tanpa Biaya Server)</span>
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed">
                    Seluruh halaman publik portal dapat diakses gratis oleh masyarakat dan pegawai
                    tanpa login Google. Gunakan salah satu cara di bawah ini agar konfigurasi modul,
                    profil pimpinan, dan Google Sheets Anda aktif untuk semua pengunjung.
                  </p>
                </div>

                {/* Cara 1: Tautan Publik Instan */}
                <div className="rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                    <Share2 className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    <span>1. Salin Tautan Publik Instan</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Tautan ini membawa seluruh URL modul, profil Kata Pengantar, dan ID Google
                    Sheets Anda (PIN admin tidak ikut disertakan demi keamanan). Siapa saja yang
                    membuka tautan ini langsung melihat konfigurasi resmi Anda.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="flex-1 flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 min-w-0">
                      <Link2 className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                      <input
                        type="text"
                        readOnly
                        aria-label="Tautan publik portal"
                        value={publicShareUrl}
                        className="w-full bg-transparent font-mono text-xs text-slate-700 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyShareUrl()}
                      className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedShareUrl ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                          <span>Tautan Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 text-amber-400" aria-hidden="true" />
                          <span>Salin Tautan Publik</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Cara 2: Ekspor Konfigurasi Statis */}
                <div className="rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                        <Download className="h-4 w-4 text-amber-600" aria-hidden="true" />
                        <span>2. Unduh Berkas Publik (portal-config.json)</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Simpan berkas <span className="font-mono">portal-config.json</span> ke folder{' '}
                        <span className="font-mono">public/</span> saat menaruh aplikasi di hosting
                        statis gratis (Cloudflare Pages, Vercel, Netlify, atau GitHub Pages).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDownloadPublicConfig(draft)}
                      className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="h-4 w-4 text-amber-600" aria-hidden="true" />
                      <span>Unduh portal-config.json</span>
                    </button>
                  </div>
                </div>

                {/* Cara 3: Checklist Data Live Gratis */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-2 text-xs text-slate-700 leading-relaxed">
                  <div className="font-semibold text-[#0F172A]">
                    Tips Data Statistik Live Gratis Tanpa Login:
                  </div>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>
                      Isi <strong>ID Google Spreadsheet</strong> pada tab Database &amp; Sinkronisasi
                      dan pastikan izin berbagi Google Sheet diatur ke{' '}
                      <em>&ldquo;Siapa saja yang memiliki link dapat melihat&rdquo;</em>.
                    </li>
                    <li>
                      Atau pasang <strong>URL Google Apps Script (/exec)</strong> dengan akses{' '}
                      <em>Siapa saja (Anyone)</em>.
                    </li>
                    <li>
                      Klik <strong>Simpan Konfigurasi</strong>, lalu salin tautan publik atau unduh{' '}
                      <span className="font-mono">portal-config.json</span>.
                    </li>
                  </ol>
                </div>
              </div>
            )}
          </div>

          {/* Footer Tombol Simpan */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-slate-50 border-t border-slate-200 shrink-0">
            <p className="text-xs text-slate-500">
              Perubahan disimpan ke <span className="font-mono">localStorage</span> dan disinkronkan
              ke Google Drive bila terhubung.
            </p>
            <div className="flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Save className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                <span>Simpan Konfigurasi</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
