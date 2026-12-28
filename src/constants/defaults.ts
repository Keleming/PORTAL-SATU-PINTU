import { KpiStats, ModuleConfig, PortalDatabaseRecord, PortalSettings } from '../types/portal';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_jembrana_dprd_1796044924224.jpg';
export const DEFAULT_SEKWAN_PHOTO = '/src/assets/images/sekwan_portrait_prop_1797227358582.jpg';
export const PEMKAB_LOGO_IMAGE = '/assets/aistudio/app-logo_5929a0ef.png';
export const PAGE_BACKDROP_IMAGE = '/src/assets/images/jembrana_editorial_bg_1798426510573.jpg';

export const DRIVE_DB_FILENAME = 'portal_dprd_jembrana_db.json';
export const LOCAL_STORAGE_KEY = 'jembrana_dprd_portal_db_v1';

export const DEFAULT_KPI_STATS: KpiStats = {
  E_Risalah: 48,
  SIMPEG: 19,
  SPPD: 74,
  Buku_Tamu: 156,
};

export const MODULE_CATALOG: ModuleConfig[] = [
  {
    id: 'e-risalah',
    name: 'E-Risalah & Persidangan',
    shortCategory: 'Persidangan & Risalah',
    description:
      'Pencatatan risalah rapat paripurna dan komisi, transkripsi audio persidangan, serta daftar hadir digital pimpinan dan anggota dewan.',
    sheetName: 'E_Risalah',
    url: 'https://e-risalah-dprd-kabupaten-jembrana.ai.studio/',
    openMode: 'new_tab',
    statusLabel: 'Siap Digunakan',
  },
  {
    id: 'simpeg',
    name: 'SIMPEG Auto-Usulan',
    shortCategory: 'Kepegawaian ASN',
    description:
      'Pemantauan otomatis jadwal Kenaikan Gaji Berkala (KGB), Kenaikan Pangkat (KP), dan Batas Usia Pensiun (BUP) berbasis NIP.',
    sheetName: 'SIMPEG',
    url: 'https://simpeg-setwan-jembrana.ai.studio',
    openMode: 'new_tab',
    statusLabel: 'Siap Digunakan',
  },
  {
    id: 'sppd',
    name: 'E-SPPD & Perjalanan Dinas',
    shortCategory: 'Keuangan & Perjalanan',
    description:
      'Pembuatan Surat Tugas, Surat Perintah Perjalanan Dinas (SPPD), rincian biaya riil, serta pertanggungjawaban SPJ Dewan, Sekwan, dan Pendamping.',
    sheetName: 'SPPD',
    url: 'https://S.id/E-PERAWAN-JEMBRANA',
    openMode: 'new_tab',
    statusLabel: 'Siap Digunakan',
  },
  {
    id: 'me-tamiu',
    name: 'Me-Tamiu (Buku Tamu Digital)',
    shortCategory: 'Layanan Publik & Audiensi',
    description:
      'Registrasi kunjungan kerja daerah, penerimaan tamu kedewanan, serta penjadwalan audiensi resmi masyarakat dan instansi.',
    sheetName: 'Buku_Tamu',
    url: 'https://maturtamu.vercel.app/',
    openMode: 'new_tab',
    statusLabel: 'Siap Digunakan',
  },
];

export const DEFAULT_SETTINGS: PortalSettings = {
  appsScriptUrl: '',
  spreadsheetId: '',
  secretaryName: 'Sekretaris DPRD Kabupaten Jembrana',
  secretaryTitle: 'Sekretariat DPRD Kabupaten Jembrana',
  secretaryPhotoUrl: DEFAULT_SEKWAN_PHOTO,
  securityPin: 'kArinA123',
  modules: {
    'e-risalah': { url: 'https://e-risalah-dprd-kabupaten-jembrana.ai.studio/', openMode: 'new_tab' },
    simpeg: { url: 'https://simpeg-setwan-jembrana.ai.studio', openMode: 'new_tab' },
    sppd: { url: 'https://S.id/E-PERAWAN-JEMBRANA', openMode: 'new_tab' },
    'me-tamiu': { url: 'https://maturtamu.vercel.app/', openMode: 'new_tab' },
  },
};

export const DEFAULT_DATABASE_RECORD: PortalDatabaseRecord = {
  version: 1,
  updatedAt: new Date().toISOString(),
  settings: DEFAULT_SETTINGS,
  kpiStats: DEFAULT_KPI_STATS,
  lastSheetsSyncAt: null,
};
