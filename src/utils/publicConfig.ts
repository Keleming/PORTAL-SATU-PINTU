import { DEFAULT_DATABASE_RECORD } from '../constants/defaults';
import { KpiStats, PortalDatabaseRecord, PortalSettings } from '../types/portal';
import { normalizeDatabaseRecord } from '../services/portalStorage';

/**
 * Encodes a PortalSettings object into a URL-safe base64 string for zero-backend public sharing.
 */
export function encodePublicConfig(settings: PortalSettings): string {
  const payload = {
    v: 1,
    s: settings,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decodes a URL-safe base64 public config string back into partial PortalSettings.
 * Returns null if invalid or corrupted.
 */
export function decodePublicConfig(encoded: string): Partial<PortalSettings> | null {
  try {
    const trimmed = encoded.trim();
    if (!trimmed) return null;
    let base64 = trimmed.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as { v?: number; s?: Partial<PortalSettings> } | Partial<PortalSettings>;

    if (!parsed || typeof parsed !== 'object') return null;
    if ('s' in parsed && parsed.s && typeof parsed.s === 'object') {
      return parsed.s;
    }
    return parsed as Partial<PortalSettings>;
  } catch {
    return null;
  }
}

/**
 * Strips sensitive/admin-only fields (such as securityPin) when exporting a public config file.
 */
export function buildPublicExportRecord(record: PortalDatabaseRecord): PortalDatabaseRecord {
  const normalized = normalizeDatabaseRecord(record);
  return {
    ...normalized,
    updatedAt: new Date().toISOString(),
    settings: {
      ...normalized.settings,
      // Keep default PIN in public static export so admin PIN is never leaked publicly
      securityPin: DEFAULT_DATABASE_RECORD.settings.securityPin,
    },
  };
}

/**
 * Parses Google Visualization API response text (`google.visualization.Query.setResponse(...)`)
 * to count non-empty data rows from a publicly shared Google Sheet without requiring OAuth.
 */
export function parseGvizRowCount(responseText: string): number {
  const startIdx = responseText.indexOf('{');
  const endIdx = responseText.lastIndexOf('}');
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    throw new Error('Format respon Google Sheets publik tidak dikenali.');
  }

  const jsonStr = responseText.slice(startIdx, endIdx + 1);
  const parsed = JSON.parse(jsonStr) as {
    status?: string;
    errors?: Array<{ detailed_message?: string; message?: string }>;
    table?: {
      rows?: Array<{ c?: Array<{ v?: unknown; f?: string } | null> }>;
    };
  };

  if (parsed.status === 'error') {
    const errMsg =
      parsed.errors?.[0]?.detailed_message ||
      parsed.errors?.[0]?.message ||
      'Sheet tidak ditemukan atau belum dibagikan untuk publik.';
    throw new Error(errMsg);
  }

  const rows = parsed.table?.rows ?? [];
  return rows.filter((row) =>
    (row.c ?? []).some((cell) => {
      if (!cell || cell.v === null || cell.v === undefined) return false;
      return String(cell.v).trim() !== '';
    })
  ).length;
}

/**
 * Merges a public config object (from URL param or portal-config.json) onto the base database record.
 */
export function applyPublicSettingsOverride(
  base: PortalDatabaseRecord,
  publicSettings: Partial<PortalSettings>
): PortalDatabaseRecord {
  return normalizeDatabaseRecord({
    ...base,
    settings: {
      ...base.settings,
      ...publicSettings,
      modules: {
        ...base.settings.modules,
        ...(publicSettings.modules ?? {}),
      },
    },
  });
}

export function hasConfiguredLiveSync(settings: PortalSettings): boolean {
  return Boolean(settings.appsScriptUrl.trim() || settings.spreadsheetId.trim());
}

export function countActiveModuleLinks(settings: PortalSettings): number {
  return Object.values(settings.modules).filter((m) => Boolean(m?.url?.trim())).length;
}

export function buildPublicShareUrl(origin: string, pathname: string, settings: PortalSettings): string {
  // Never embed custom securityPin in a shared public link
  const sanitizedSettings: PortalSettings = {
    ...settings,
    securityPin: DEFAULT_DATABASE_RECORD.settings.securityPin,
  };
  const encoded = encodePublicConfig(sanitizedSettings);
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${cleanOrigin}${cleanPath}?portal=${encoded}`;
}

export type PublicStatsKeys = keyof KpiStats;
