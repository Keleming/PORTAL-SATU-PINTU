export type ModuleId = 'e-risalah' | 'simpeg' | 'sppd' | 'me-tamiu';

export type ModuleOpenMode = 'new_tab' | 'iframe';

export interface ModuleConfig {
  id: ModuleId;
  name: string;
  shortCategory: string;
  description: string;
  sheetName: 'E_Risalah' | 'SIMPEG' | 'SPPD' | 'Buku_Tamu';
  url: string;
  openMode: ModuleOpenMode;
  statusLabel: string;
}

export interface KpiStats {
  E_Risalah: number;
  SIMPEG: number;
  SPPD: number;
  Buku_Tamu: number;
}

export interface PortalSettings {
  appsScriptUrl: string;
  spreadsheetId: string;
  secretaryName: string;
  secretaryTitle: string;
  secretaryPhotoUrl: string;
  securityPin: string;
  modules: Record<ModuleId, { url: string; openMode: ModuleOpenMode }>;
}

export interface PortalDatabaseRecord {
  version: number;
  updatedAt: string;
  settings: PortalSettings;
  kpiStats: KpiStats;
  lastSheetsSyncAt: string | null;
}

export type ConnectionMode = 'connected' | 'local';
