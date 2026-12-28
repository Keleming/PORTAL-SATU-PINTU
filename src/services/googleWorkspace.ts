import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { DRIVE_DB_FILENAME } from '../constants/defaults';
import { KpiStats, PortalDatabaseRecord } from '../types/portal';
import { parseGvizRowCount } from '../utils/publicConfig';
import { normalizeDatabaseRecord } from './portalStorage';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/spreadsheets.readonly',
];

const provider = new GoogleAuthProvider();
WORKSPACE_SCOPES.forEach((scope) => provider.addScope(scope));

let isSigningIn = false;
// Keep OAuth access token strictly in memory (never in localStorage or sessionStorage)
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: (user: User | null) => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.(user);
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.(null);
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string }> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Gagal memperoleh token akses Google Workspace.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const logoutGoogle = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
};

export interface DriveDatabaseLoadResult {
  fileId: string | null;
  record: PortalDatabaseRecord | null;
  modifiedTime: string | null;
}

export async function loadPortalDatabaseFromDrive(
  accessToken: string
): Promise<DriveDatabaseLoadResult> {
  const query = encodeURIComponent(`name = '${DRIVE_DB_FILENAME}' and trashed = false`);
  const listRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc&pageSize=1`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!listRes.ok) {
    const errText = await listRes.text();
    throw new Error(`Gagal mengakses Google Drive (${listRes.status}): ${errText}`);
  }

  const listJson = (await listRes.json()) as {
    files?: Array<{ id: string; name: string; modifiedTime?: string }>;
  };

  const file = listJson.files?.[0];
  if (!file) {
    return { fileId: null, record: null, modifiedTime: null };
  }

  const contentRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!contentRes.ok) {
    throw new Error(`Gagal membaca berkas basis data Google Drive (${contentRes.status}).`);
  }

  const parsed = (await contentRes.json()) as Partial<PortalDatabaseRecord>;
  return {
    fileId: file.id,
    record: normalizeDatabaseRecord(parsed),
    modifiedTime: file.modifiedTime ?? null,
  };
}

export async function savePortalDatabaseToDrive(
  accessToken: string,
  record: PortalDatabaseRecord,
  existingFileId?: string | null
): Promise<{ fileId: string; modifiedTime: string }> {
  const metadata = {
    name: DRIVE_DB_FILENAME,
    mimeType: 'application/json',
    description:
      'Basis data utama Portal Terpadu Satu Pintu Sekretariat DPRD Kabupaten Jembrana',
  };

  const boundary = 'jembrana_portal_boundary_' + Math.random().toString(36).slice(2);
  const body = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    JSON.stringify(metadata),
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    JSON.stringify(record, null, 2),
    `--${boundary}--`,
  ].join('\r\n');

  const url = existingFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existingFileId)}?uploadType=multipart&fields=id,modifiedTime`
    : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime';

  const res = await fetch(url, {
    method: existingFileId ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal menyimpan basis data ke Google Drive (${res.status}): ${errText}`);
  }

  const saved = (await res.json()) as { id: string; modifiedTime?: string };
  return {
    fileId: saved.id,
    modifiedTime: saved.modifiedTime ?? new Date().toISOString(),
  };
}

function extractCountValue(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return Math.max(0, Math.round(val));
  }
  if (Array.isArray(val)) {
    return val.length;
  }
  if (val && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    if (typeof obj.count === 'number') return Math.max(0, Math.round(obj.count));
    if (typeof obj.total === 'number') return Math.max(0, Math.round(obj.total));
    if (Array.isArray(obj.rows)) return obj.rows.length;
    if (Array.isArray(obj.data)) return obj.data.length;
  }
  return null;
}

export async function fetchSheetStatsFromAppsScript(
  appsScriptUrl: string
): Promise<Partial<KpiStats>> {
  const trimmed = appsScriptUrl.trim();
  if (!trimmed) {
    throw new Error('URL Google Apps Script (/exec) belum dikonfigurasi.');
  }

  const res = await fetch(trimmed, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error(`Respon server Apps Script tidak berhasil (HTTP ${res.status}).`);
  }

  const json = (await res.json()) as Record<string, unknown>;
  const root =
    (json.stats as Record<string, unknown> | undefined) ??
    (json.data as Record<string, unknown> | undefined) ??
    json;

  const findSheetMetric = (candidates: string[]): number | undefined => {
    for (const key of candidates) {
      if (key in root) {
        const parsed = extractCountValue(root[key]);
        if (parsed !== null) return parsed;
      }
      const lowerMatch = Object.keys(root).find(
        (k) => k.toLowerCase() === key.toLowerCase()
      );
      if (lowerMatch) {
        const parsed = extractCountValue(root[lowerMatch]);
        if (parsed !== null) return parsed;
      }
    }
    return undefined;
  };

  return {
    E_Risalah: findSheetMetric(['E_Risalah', 'e_risalah', 'risalah']),
    SIMPEG: findSheetMetric(['SIMPEG', 'simpeg']),
    SPPD: findSheetMetric(['SPPD', 'sppd']),
    Buku_Tamu: findSheetMetric(['Buku_Tamu', 'buku_tamu', 'bukutamu', 'me_tamiu']),
  };
}

export async function fetchSheetStatsFromGoogleApi(
  accessToken: string,
  spreadsheetId: string
): Promise<Partial<KpiStats>> {
  const cleanId = spreadsheetId.trim();
  if (!cleanId) {
    throw new Error('ID Spreadsheet belum dikonfigurasi.');
  }

  // Always fetch spreadsheet metadata first to verify actual tab names
  const metaRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cleanId)}?fields=sheets.properties.title`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!metaRes.ok) {
    throw new Error(`Gagal membaca metadata Google Sheets (HTTP ${metaRes.status}).`);
  }

  const metaJson = (await metaRes.json()) as {
    sheets?: Array<{ properties?: { title?: string } }>;
  };

  const titles = (metaJson.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));

  const targetKeys: Array<keyof KpiStats> = ['E_Risalah', 'SIMPEG', 'SPPD', 'Buku_Tamu'];
  const result: Partial<KpiStats> = {};

  await Promise.all(
    targetKeys.map(async (key) => {
      const matchedTitle = titles.find(
        (t) => t.toLowerCase() === key.toLowerCase()
      );
      if (!matchedTitle) return;

      const range = encodeURIComponent(`'${matchedTitle}'!A2:A`);
      const valuesRes = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cleanId)}/values/${range}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (valuesRes.ok) {
        const valJson = (await valuesRes.json()) as { values?: unknown[][] };
        const nonEmptyRows = (valJson.values ?? []).filter((row) =>
          row.some((cell) => String(cell ?? '').trim() !== '')
        );
        result[key] = nonEmptyRows.length;
      }
    })
  );

  return result;
}

export async function fetchSheetStatsFromPublicSpreadsheet(
  spreadsheetId: string
): Promise<Partial<KpiStats>> {
  const cleanId = spreadsheetId.trim();
  if (!cleanId) {
    throw new Error('ID Spreadsheet belum dikonfigurasi.');
  }

  const targetKeys: Array<keyof KpiStats> = ['E_Risalah', 'SIMPEG', 'SPPD', 'Buku_Tamu'];
  const result: Partial<KpiStats> = {};
  let successCount = 0;

  await Promise.all(
    targetKeys.map(async (key) => {
      const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(
        cleanId
      )}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(key)}`;
      const res = await fetch(url, { method: 'GET' });
      if (!res.ok) return;
      const text = await res.text();
      try {
        result[key] = parseGvizRowCount(text);
        successCount += 1;
      } catch {
        // Skip individual missing/unshared tab cleanly
      }
    })
  );

  if (successCount === 0) {
    throw new Error(
      'Spreadsheet publik belum dapat diakses. Pastikan akses Google Sheet diatur ke "Siapa saja yang memiliki link dapat melihat".'
    );
  }

  return result;
}

export const APPS_SCRIPT_TEMPLATE = `/**
 * Portal Terpadu Satu Pintu - Sekretariat DPRD Kabupaten Jembrana
 * Tempelkan skrip ini pada Google Sheets: Ekstensi > Apps Script
 * Lalu klik Terapkan > Deployment baru > Jenis: Aplikasi Web (Akses: Siapa saja)
 */
function doGet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetNames = ['E_Risalah', 'SIMPEG', 'SPPD', 'Buku_Tamu'];
  var stats = {};

  sheetNames.forEach(function (name) {
    var sheet = ss.getSheetByName(name);
    if (!sheet) {
      stats[name] = 0;
      return;
    }
    var lastRow = sheet.getLastRow();
    // Baris 1 adalah header kolom, data dimulai dari baris 2
    if (lastRow <= 1) {
      stats[name] = 0;
      return;
    }
    var values = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    var count = 0;
    for (var i = 0; i < values.length; i++) {
      if (String(values[i][0]).trim() !== '') {
        count++;
      }
    }
    stats[name] = count;
  });

  var payload = {
    ok: true,
    updatedAt: new Date().toISOString(),
    stats: stats
  };

  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}`;

export interface CreatedMasterSpreadsheet {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
}

export async function createMasterSpreadsheetInDrive(
  accessToken: string
): Promise<CreatedMasterSpreadsheet> {
  const title = 'Database Portal Terpadu DPRD Kabupaten Jembrana';

  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title,
        locale: 'id_ID',
        timeZone: 'Asia/Makassar',
      },
      sheets: [
        { properties: { title: 'E_Risalah', gridProperties: { frozenRowCount: 1 } } },
        { properties: { title: 'SIMPEG', gridProperties: { frozenRowCount: 1 } } },
        { properties: { title: 'SPPD', gridProperties: { frozenRowCount: 1 } } },
        { properties: { title: 'Buku_Tamu', gridProperties: { frozenRowCount: 1 } } },
      ],
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Gagal membuat Google Spreadsheet otomatis (${createRes.status}): ${errText}`);
  }

  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
  };

  // Isi header kolom standar & contoh baris awal agar siap pakai dan langsung terbaca KPI
  const populateRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(created.spreadsheetId)}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          {
            range: 'E_Risalah!A1:F2',
            values: [
              ['No', 'Tanggal Rapat', 'Jenis Rapat', 'Agenda Pembahasan', 'Pimpinan Rapat', 'Status'],
              ['01/RIS/2026', '2026-12-12', 'Rapat Paripurna', 'Pembahasan Rancangan APBD Kabupaten Jembrana', 'Ketua DPRD', 'Final'],
            ],
          },
          {
            range: 'SIMPEG!A1:F2',
            values: [
              ['NIP', 'Nama Pegawai', 'Jabatan', 'Jenis Usulan', 'TMT Usulan', 'Status'],
              ['198504122010011008', 'I Made Santika, S.Sos', 'Analis Kebijakan Ahli Muda', 'Kenaikan Gaji Berkala (KGB)', '2027-01-01', 'Dalam Proses'],
            ],
          },
          {
            range: 'SPPD!A1:F2',
            values: [
              ['Nomor SPPD', 'Nama Pelaksana', 'Tujuan Dinas', 'Tgl Berangkat', 'Tgl Kembali', 'Status SPJ'],
              ['090/01/SPPD/2026', 'Komisi I DPRD', 'Kementerian Dalam Negeri, Jakarta', '2026-12-14', '2026-12-16', 'Terverifikasi'],
            ],
          },
          {
            range: 'Buku_Tamu!A1:F2',
            values: [
              ['Tanggal', 'Nama Tamu', 'Instansi / Asal', 'Keperluan / Audiensi', 'Penerima', 'Status'],
              ['2026-12-12', 'Perwakilan Sekretariat DPRD Badung', 'DPRD Kabupaten Badung', 'Kunjungan Kerja Studi Komparasi E-Risalah', 'Bagian Persidangan', 'Diterima'],
            ],
          },
        ],
      }),
    }
  );

  if (!populateRes.ok) {
    // Tetap kembalikan ID spreadsheet yang sudah dibuat meskipun pengisian contoh gagal
    return {
      spreadsheetId: created.spreadsheetId,
      spreadsheetUrl:
        created.spreadsheetUrl ||
        `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
      title,
    };
  }

  return {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
    title,
  };
}

