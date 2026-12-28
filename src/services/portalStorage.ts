import {
  DEFAULT_DATABASE_RECORD,
  DEFAULT_KPI_STATS,
  DEFAULT_SETTINGS,
  LOCAL_STORAGE_KEY,
} from '../constants/defaults';
import { PortalDatabaseRecord } from '../types/portal';

function mergeDatabaseRecord(raw: Partial<PortalDatabaseRecord> | null | undefined): PortalDatabaseRecord {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_DATABASE_RECORD,
      updatedAt: new Date().toISOString(),
    };
  }

  const rawSettings = raw.settings ?? ({} as Partial<PortalDatabaseRecord['settings']>);
  const rawModules = rawSettings.modules ?? ({} as Partial<PortalDatabaseRecord['settings']['modules']>);

  return {
    version: typeof raw.version === 'number' ? raw.version : 1,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
    lastSheetsSyncAt: typeof raw.lastSheetsSyncAt === 'string' ? raw.lastSheetsSyncAt : null,
    kpiStats: {
      E_Risalah:
        typeof raw.kpiStats?.E_Risalah === 'number' ? raw.kpiStats.E_Risalah : DEFAULT_KPI_STATS.E_Risalah,
      SIMPEG: typeof raw.kpiStats?.SIMPEG === 'number' ? raw.kpiStats.SIMPEG : DEFAULT_KPI_STATS.SIMPEG,
      SPPD: typeof raw.kpiStats?.SPPD === 'number' ? raw.kpiStats.SPPD : DEFAULT_KPI_STATS.SPPD,
      Buku_Tamu:
        typeof raw.kpiStats?.Buku_Tamu === 'number' ? raw.kpiStats.Buku_Tamu : DEFAULT_KPI_STATS.Buku_Tamu,
    },
    settings: {
      appsScriptUrl:
        typeof rawSettings.appsScriptUrl === 'string'
          ? rawSettings.appsScriptUrl
          : DEFAULT_SETTINGS.appsScriptUrl,
      spreadsheetId:
        typeof rawSettings.spreadsheetId === 'string'
          ? rawSettings.spreadsheetId
          : DEFAULT_SETTINGS.spreadsheetId,
      secretaryName:
        typeof rawSettings.secretaryName === 'string' && rawSettings.secretaryName.trim()
          ? rawSettings.secretaryName
          : DEFAULT_SETTINGS.secretaryName,
      secretaryTitle:
        typeof rawSettings.secretaryTitle === 'string' &&
        rawSettings.secretaryTitle.trim() &&
        rawSettings.secretaryTitle.trim() !== 'Sekretariat DPRD Kabupaten Jembrana'
          ? rawSettings.secretaryTitle
          : DEFAULT_SETTINGS.secretaryTitle,
      secretaryPhotoUrl:
        typeof rawSettings.secretaryPhotoUrl === 'string' &&
        rawSettings.secretaryPhotoUrl.trim() &&
        rawSettings.secretaryPhotoUrl.trim() !== '/src/assets/images/sekwan_jembrana_portrait_1796044924795.jpg' &&
        rawSettings.secretaryPhotoUrl.trim() !== '/assets/aistudio/IMG_3497.JPG_4a706d6a.jpeg' &&
        rawSettings.secretaryPhotoUrl.trim() !== '/src/assets/images/sekwan_remade_portrait_1797226346237.jpg' &&
        rawSettings.secretaryPhotoUrl.trim() !== '/src/assets/images/sekwan_portrait_hd_1797226879199.jpg'
          ? rawSettings.secretaryPhotoUrl
          : DEFAULT_SETTINGS.secretaryPhotoUrl,
      securityPin:
        typeof rawSettings.securityPin === 'string' &&
        rawSettings.securityPin.trim().length >= 4 &&
        rawSettings.securityPin.trim() !== '123456'
          ? rawSettings.securityPin
          : DEFAULT_SETTINGS.securityPin,
      modules: {
        'e-risalah': {
          url: rawModules['e-risalah']?.url?.trim() || DEFAULT_SETTINGS.modules['e-risalah'].url,
          openMode:
            rawModules['e-risalah']?.openMode === 'iframe' ? 'iframe' : 'new_tab',
        },
        simpeg: {
          url: rawModules.simpeg?.url?.trim() || DEFAULT_SETTINGS.modules.simpeg.url,
          openMode: rawModules.simpeg?.openMode === 'iframe' ? 'iframe' : 'new_tab',
        },
        sppd: {
          url: rawModules.sppd?.url?.trim() || DEFAULT_SETTINGS.modules.sppd.url,
          openMode: rawModules.sppd?.openMode === 'iframe' ? 'iframe' : 'new_tab',
        },
        'me-tamiu': {
          url:
            rawModules['me-tamiu']?.url?.trim() &&
            rawModules['me-tamiu'].url.trim() !== 'https://maturtamu.ai.studio/'
              ? rawModules['me-tamiu'].url.trim()
              : DEFAULT_SETTINGS.modules['me-tamiu'].url,
          openMode: rawModules['me-tamiu']?.openMode === 'iframe' ? 'iframe' : 'new_tab',
        },
      },
    },
  };
}

export function loadFromLocalStorage(): PortalDatabaseRecord {
  try {
    const serialized = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!serialized) {
      return mergeDatabaseRecord(null);
    }
    const parsed = JSON.parse(serialized) as Partial<PortalDatabaseRecord>;
    return mergeDatabaseRecord(parsed);
  } catch {
    return mergeDatabaseRecord(null);
  }
}

export function saveToLocalStorage(record: PortalDatabaseRecord): PortalDatabaseRecord {
  const normalized = mergeDatabaseRecord({
    ...record,
    updatedAt: new Date().toISOString(),
  });
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota issues safely
  }
  return normalized;
}

export function normalizeDatabaseRecord(raw: Partial<PortalDatabaseRecord>): PortalDatabaseRecord {
  return mergeDatabaseRecord(raw);
}
