/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { CheckCircle2, Landmark, X } from 'lucide-react';
import { ConfirmDialogModal } from './components/ConfirmDialogModal';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { IframePreviewModal } from './components/IframePreviewModal';
import { KataPengantar } from './components/KataPengantar';
import { ModuleUnconfiguredModal } from './components/ModuleUnconfiguredModal';
import { ModulesGrid } from './components/ModulesGrid';
import { PinGateModal } from './components/PinGateModal';
import { SettingsModal } from './components/SettingsModal';
import { useIdleShowcase } from './hooks/useIdleShowcase';
import {
  DRIVE_DB_FILENAME,
  LOCAL_STORAGE_KEY,
  MODULE_CATALOG,
  PAGE_BACKDROP_IMAGE,
  PEMKAB_LOGO_IMAGE,
} from './constants/defaults';
import {
  createMasterSpreadsheetInDrive,
  fetchSheetStatsFromAppsScript,
  fetchSheetStatsFromGoogleApi,
  fetchSheetStatsFromPublicSpreadsheet,
  getAccessToken,
  googleSignIn,
  initAuth,
  loadPortalDatabaseFromDrive,
  logoutGoogle,
  savePortalDatabaseToDrive,
} from './services/googleWorkspace';
import { loadFromLocalStorage, normalizeDatabaseRecord, saveToLocalStorage } from './services/portalStorage';
import {
  ConnectionMode,
  ModuleConfig,
  ModuleOpenMode,
  PortalDatabaseRecord,
  PortalSettings,
} from './types/portal';
import {
  applyPublicSettingsOverride,
  buildPublicExportRecord,
  countActiveModuleLinks,
  decodePublicConfig,
} from './utils/publicConfig';
import { getWitaSnapshot } from './utils/witaTime';

interface PendingConfirmAction {
  title: string;
  description: string;
  confirmLabel: string;
  action: () => Promise<void>;
}

export default function App() {
  const [dbRecord, setDbRecord] = useState<PortalDatabaseRecord>(() => loadFromLocalStorage());
  const [witaNow, setWitaNow] = useState(() => getWitaSnapshot());
  const [searchQuery, setSearchQuery] = useState('');

  // Google Workspace Auth & Drive state
  const [user, setUser] = useState<User | null>(null);
  const [driveConnected, setDriveConnected] = useState(false);
  const [driveFileId, setDriveFileId] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isDriveBusy, setIsDriveBusy] = useState(false);

  // Google Sheets sync state
  const [sheetsConnected, setSheetsConnected] = useState(false);

  // Modals & notifications
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [iframeModule, setIframeModule] = useState<(ModuleConfig & { url: string }) | null>(null);
  const [unconfiguredModule, setUnconfiguredModule] = useState<(ModuleConfig & { recordCount?: number }) | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmAction | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [footerLogoFailed, setFooterLogoFailed] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Real-time WITA clock (Asia/Makassar)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setWitaNow(getWitaSnapshot());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const persistLocal = useCallback((nextRecord: PortalDatabaseRecord) => {
    const saved = saveToLocalStorage(nextRecord);
    setDbRecord(saved);
    return saved;
  }, []);

  const refreshSheetsStats = useCallback(
    async (customSettings?: PortalSettings, notifyIfUnconfigured = false) => {
      const activeSettings = customSettings ?? dbRecord.settings;
      const appsScriptUrl = activeSettings.appsScriptUrl.trim();
      const spreadsheetId = activeSettings.spreadsheetId.trim();
      const token = getAccessToken();

      if (!appsScriptUrl && !spreadsheetId) {
        setSheetsConnected(false);
        if (notifyIfUnconfigured) {
          showToast('Menampilkan data statistik portal publik terbaru.');
        }
        return;
      }

      try {
        const fetched = appsScriptUrl
          ? await fetchSheetStatsFromAppsScript(appsScriptUrl)
          : token
          ? await fetchSheetStatsFromGoogleApi(token, spreadsheetId)
          : await fetchSheetStatsFromPublicSpreadsheet(spreadsheetId);

        const nextStats = {
          E_Risalah: fetched.E_Risalah ?? dbRecord.kpiStats.E_Risalah,
          SIMPEG: fetched.SIMPEG ?? dbRecord.kpiStats.SIMPEG,
          SPPD: fetched.SPPD ?? dbRecord.kpiStats.SPPD,
          Buku_Tamu: fetched.Buku_Tamu ?? dbRecord.kpiStats.Buku_Tamu,
        };

        persistLocal({
          ...dbRecord,
          settings: activeSettings,
          kpiStats: nextStats,
          lastSheetsSyncAt: new Date().toISOString(),
        });

        setSheetsConnected(true);
      } catch {
        setSheetsConnected(false);
      }
    },
    [dbRecord, persistLocal, showToast]
  );

  // Sync from Google Drive when authenticated
  const pullFromDrive = useCallback(
    async (accessToken: string, promptCreateIfMissing: boolean) => {
      setIsDriveBusy(true);
      try {
        const result = await loadPortalDatabaseFromDrive(accessToken);
        if (result.fileId && result.record) {
          setDriveFileId(result.fileId);
          const merged = persistLocal(result.record);
          showToast('Basis data berhasil dimuat dari Google Drive.');
          if (merged.settings.appsScriptUrl || merged.settings.spreadsheetId) {
            void refreshSheetsStats(merged.settings);
          }
        } else if (promptCreateIfMissing) {
          setPendingConfirm({
            title: 'Inisialisasi Basis Data Google Drive',
            description: `Berkas basis data "${DRIVE_DB_FILENAME}" belum ditemukan di Google Drive Anda. Buat berkas baru dengan konfigurasi portal saat ini?`,
            confirmLabel: 'Buat di Google Drive',
            action: async () => {
              const saved = await savePortalDatabaseToDrive(accessToken, dbRecord, null);
              setDriveFileId(saved.fileId);
              showToast('Basis data baru berhasil dibuat di Google Drive.');
            },
          });
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Gagal mengakses basis data Google Drive.';
        showToast(msg);
      } finally {
        setIsDriveBusy(false);
      }
    },
    [dbRecord, persistLocal, refreshSheetsStats, showToast]
  );

  // Initialize Firebase Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (authedUser) => {
        setUser(authedUser);
        setDriveConnected(true);
      },
      () => {
        setDriveConnected(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Load shared URL config (?portal=...) or static public /portal-config.json on mount, then auto-sync Sheets
  useEffect(() => {
    let cancelled = false;

    const bootstrapPublicConfig = async () => {
      const params = new URLSearchParams(window.location.search);
      const encodedPortal = params.get('portal');

      if (encodedPortal) {
        const decoded = decodePublicConfig(encodedPortal);
        if (decoded && !cancelled) {
          const applied = persistLocal(applyPublicSettingsOverride(dbRecord, decoded));
          if (applied.settings.appsScriptUrl.trim() || applied.settings.spreadsheetId.trim()) {
            void refreshSheetsStats(applied.settings);
          }
          return;
        }
      }

      const hasLocalOverride = Boolean(window.localStorage.getItem(LOCAL_STORAGE_KEY));
      if (!hasLocalOverride) {
        try {
          const res = await fetch('./portal-config.json', { cache: 'no-store' });
          if (res.ok && !cancelled) {
            const raw = (await res.json()) as Partial<PortalDatabaseRecord>;
            const normalized = normalizeDatabaseRecord(raw);
            const saved = persistLocal(normalized);
            if (saved.settings.appsScriptUrl.trim() || saved.settings.spreadsheetId.trim()) {
              void refreshSheetsStats(saved.settings);
            }
            return;
          }
        } catch {
          // Ignore missing static portal-config.json safely
        }
      }

      if (
        !cancelled &&
        (dbRecord.settings.appsScriptUrl.trim() || dbRecord.settings.spreadsheetId.trim())
      ) {
        void refreshSheetsStats(dbRecord.settings);
      }
    };

    void bootstrapPublicConfig();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    try {
      const { user: signedUser, accessToken } = await googleSignIn();
      setUser(signedUser);
      setDriveConnected(true);
      await pullFromDrive(accessToken, true);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Masuk dengan Google dibatalkan atau gagal.';
      showToast(msg);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    await logoutGoogle();
    setUser(null);
    setDriveConnected(false);
    setDriveFileId(null);
    showToast('Koneksi Google Drive diputuskan. Portal beralih ke Mode Lokal.');
  };

  const handleSaveSettings = (nextSettings: PortalSettings) => {
    const nextRecord = persistLocal({
      ...dbRecord,
      settings: nextSettings,
    });
    setIsSettingsOpen(false);
    showToast('Konfigurasi disimpan ke cadangan lokal browser.');

    if (nextSettings.appsScriptUrl || (nextSettings.spreadsheetId && getAccessToken())) {
      void refreshSheetsStats(nextSettings);
    }

    const token = getAccessToken();
    if (driveConnected && token) {
      setPendingConfirm({
        title: 'Konfirmasi Pembaruan Google Drive',
        description: `Apakah Anda ingin memperbarui berkas "${DRIVE_DB_FILENAME}" di Google Drive Anda dengan konfigurasi terbaru ini?`,
        confirmLabel: 'Perbarui Google Drive',
        action: async () => {
          const saved = await savePortalDatabaseToDrive(token, nextRecord, driveFileId);
          setDriveFileId(saved.fileId);
          showToast('Konfigurasi berhasil disinkronkan ke Google Drive.');
        },
      });
    }
  };

  const handleRequestPushDrive = (draftSettings: PortalSettings) => {
    const token = getAccessToken();
    if (!token) {
      showToast('Token Google Drive tidak aktif. Silakan masuk ulang.');
      return;
    }

    const nextRecord = persistLocal({
      ...dbRecord,
      settings: draftSettings,
    });

    setPendingConfirm({
      title: 'Konfirmasi Sinkronisasi ke Google Drive',
      description: `Tindakan ini akan ${
        driveFileId ? 'memperbarui' : 'membuat'
      } berkas "${DRIVE_DB_FILENAME}" di Google Drive Anda dengan data pengaturan dan statistik saat ini.`,
      confirmLabel: 'Simpan ke Google Drive',
      action: async () => {
        const saved = await savePortalDatabaseToDrive(token, nextRecord, driveFileId);
        setDriveFileId(saved.fileId);
        showToast('Basis data berhasil disinkronkan ke Google Drive.');
      },
    });
  };

  const handleRequestPullDrive = () => {
    const token = getAccessToken();
    if (!token) {
      showToast('Silakan masuk dengan akun Google terlebih dahulu.');
      return;
    }
    void pullFromDrive(token, false);
  };

  const handleRequestCreateMasterSheet = (draftSettings: PortalSettings) => {
    const token = getAccessToken();
    if (!token) {
      showToast('Token Google Drive tidak aktif. Silakan masuk ulang dengan Google.');
      return;
    }

    setPendingConfirm({
      title: 'Buat Spreadsheet Master Otomatis di Google Drive',
      description:
        'Tindakan ini akan membuat berkas Google Sheets baru berjudul "Database Portal Terpadu DPRD Kabupaten Jembrana" di Google Drive Anda beserta 4 tab (E_Risalah, SIMPEG, SPPD, Buku_Tamu) dan langsung menghubungkannya ke portal.',
      confirmLabel: 'Buat & Hubungkan Sekarang',
      action: async () => {
        const created = await createMasterSpreadsheetInDrive(token);
        const updatedSettings: PortalSettings = {
          ...draftSettings,
          spreadsheetId: created.spreadsheetId,
        };
        const nextRecord = persistLocal({
          ...dbRecord,
          settings: updatedSettings,
        });

        // Sinkronkan juga ke file JSON Google Drive jika sudah terhubung
        const savedDrive = await savePortalDatabaseToDrive(token, nextRecord, driveFileId);
        setDriveFileId(savedDrive.fileId);

        showToast(`Spreadsheet "${created.title}" berhasil dibuat dan dihubungkan.`);
        await refreshSheetsStats(updatedSettings);
      },
    });
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(dbRecord, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cadangan_portal_dprd_jembrana_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPublicConfig = (draftSettings: PortalSettings) => {
    const publicPayload = buildPublicExportRecord({
      ...dbRecord,
      settings: draftSettings,
    });
    const blob = new Blob([JSON.stringify(publicPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portal-config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Berkas portal-config.json siap ditempatkan di folder public/ untuk publikasi gratis.');
  };

  const handleLaunchModule = (
    mod: ModuleConfig & { url: string; openMode: ModuleOpenMode }
  ) => {
    if (!mod.url) {
      setUnconfiguredModule({
        ...mod,
        recordCount: dbRecord.kpiStats[mod.sheetName],
      });
      return;
    }
    if (mod.openMode === 'iframe') {
      setIframeModule(mod);
    }
  };

  const activeLinksCount = useMemo(
    () => countActiveModuleLinks(dbRecord.settings),
    [dbRecord.settings]
  );

  const connectionMode: ConnectionMode = useMemo(() => {
    if (sheetsConnected) return 'connected';
    return 'local';
  }, [sheetsConnected]);

  const hasOpenOverlay = Boolean(
    isPinModalOpen ||
      isSettingsOpen ||
      iframeModule ||
      unconfiguredModule ||
      pendingConfirm ||
      searchQuery.trim()
  );

  const { spotlightModuleId } = useIdleShowcase({ paused: hasOpenOverlay });

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EE] text-[#0F172A]">
      <Header
        wita={witaNow}
        connectionMode={connectionMode}
        driveConnected={driveConnected}
        onOpenSettings={() => setIsPinModalOpen(true)}
        onStatusClick={() => setIsPinModalOpen(true)}
      />

      <main className="flex-1 flex flex-col">
        <HeroBanner
          greeting={witaNow.greeting}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeLinksCount={activeLinksCount}
          totalModulesCount={MODULE_CATALOG.length}
          sheetsConnected={sheetsConnected}
        />

        {/* Area Konten Utama dengan Latar Belakang Estetik Editorial Jembrana */}
        <div className="relative flex-1 overflow-x-clip">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden bg-[#F6F4EE]"
          >
            <img
              src={PAGE_BACKDROP_IMAGE}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center opacity-90 animate-silk-drift"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#F6F4EE]/35 via-transparent to-[#EFECE3]/65" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-14 space-y-10 sm:space-y-12">
            <KataPengantar
              secretaryName={dbRecord.settings.secretaryName}
              secretaryTitle={dbRecord.settings.secretaryTitle}
              photoUrl={dbRecord.settings.secretaryPhotoUrl}
            />

            <ModulesGrid
              searchQuery={searchQuery}
              onResetSearch={() => setSearchQuery('')}
              moduleSettings={dbRecord.settings.modules}
              stats={dbRecord.kpiStats}
              spotlightModuleId={spotlightModuleId}
              onLaunchModule={handleLaunchModule}
            />
          </div>
        </div>
      </main>

      {/* Footer Institusional Ringkas */}
      <footer className="bg-[#0B1920] text-slate-300 border-t border-amber-400/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {!footerLogoFailed ? (
                <img
                  src={PEMKAB_LOGO_IMAGE}
                  alt="Lambang Pemerintah Kabupaten Jembrana"
                  referrerPolicy="no-referrer"
                  onError={() => setFooterLogoFailed(true)}
                  className="h-9 w-9 shrink-0 object-contain drop-shadow-sm"
                />
              ) : (
                <Landmark className="h-5 w-5 text-amber-400 shrink-0" aria-hidden="true" />
              )}
              <div className="text-xs sm:text-sm">
                <span className="font-semibold text-white">
                  Sekretariat DPRD Kabupaten Jembrana
                </span>
                <span className="hidden sm:inline text-slate-500 mx-2">·</span>
                <span className="block sm:inline text-slate-400">
                  Jl. Surapati No. 3, Negara, Kabupaten Jembrana, Bali
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <a href="#beranda" className="hover:text-white transition-colors">
                Beranda
              </a>
              <a href="#sambutan" className="hover:text-white transition-colors">
                Kata Pengantar
              </a>
              <a href="#modul" className="hover:text-white transition-colors">
                Layanan Utama
              </a>
              <span className="text-slate-500">
                &copy; {new Date().getFullYear()} Sekretariat DPRD Kab. Jembrana
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Toast Notifikasi */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[70] max-w-sm rounded-xl bg-[#0F172A] text-white border border-amber-500/40 shadow-lg px-4 py-3 flex items-start gap-3"
        >
          <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs sm:text-sm leading-snug flex-1">{toastMessage}</p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Tutup notifikasi"
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Modal PIN Keamanan */}
      <PinGateModal
        isOpen={isPinModalOpen}
        expectedPin={dbRecord.settings.securityPin}
        onClose={() => setIsPinModalOpen(false)}
        onSuccess={() => {
          setIsPinModalOpen(false);
          setIsSettingsOpen(true);
        }}
      />

      {/* Modal Pengaturan Sistem */}
      <SettingsModal
        isOpen={isSettingsOpen}
        settings={dbRecord.settings}
        lastUpdatedAt={dbRecord.updatedAt}
        driveConnected={driveConnected}
        driveFileId={driveFileId}
        userEmail={user?.email ?? null}
        userName={user?.displayName ?? null}
        isSigningIn={isSigningIn}
        isDriveBusy={isDriveBusy}
        onClose={() => setIsSettingsOpen(false)}
        onSaveSettings={handleSaveSettings}
        onGoogleSignIn={handleGoogleSignIn}
        onGoogleLogout={handleGoogleLogout}
        onRequestPullDrive={handleRequestPullDrive}
        onRequestPushDrive={handleRequestPushDrive}
        onRequestCreateMasterSheet={handleRequestCreateMasterSheet}
        onDownloadBackup={handleDownloadBackup}
        onDownloadPublicConfig={handleDownloadPublicConfig}
      />

      {/* Modal Pratinjau Iframe Modul */}
      <IframePreviewModal
        module={iframeModule}
        onClose={() => setIframeModule(null)}
      />

      {/* Modal Informasi Modul Belum Dikonfigurasi */}
      <ModuleUnconfiguredModal
        module={unconfiguredModule}
        onClose={() => setUnconfiguredModule(null)}
        onOpenSettings={() => setIsPinModalOpen(true)}
      />

      {/* Dialog Konfirmasi Eksplisit Sebelum Mutasi Google Drive */}
      <ConfirmDialogModal
        isOpen={Boolean(pendingConfirm)}
        title={pendingConfirm?.title ?? ''}
        description={pendingConfirm?.description ?? ''}
        confirmLabel={pendingConfirm?.confirmLabel}
        isBusy={isDriveBusy}
        onCancel={() => setPendingConfirm(null)}
        onConfirm={async () => {
          if (!pendingConfirm) return;
          setIsDriveBusy(true);
          try {
            await pendingConfirm.action();
            setPendingConfirm(null);
          } catch (err) {
            const msg =
              err instanceof Error
                ? err.message
                : 'Gagal memperbarui Google Drive.';
            showToast(msg);
          } finally {
            setIsDriveBusy(false);
          }
        }}
      />
    </div>
  );
}
