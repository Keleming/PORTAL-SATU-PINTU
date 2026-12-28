import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_DATABASE_RECORD, DEFAULT_SETTINGS } from '../constants/defaults';
import {
  applyPublicSettingsOverride,
  buildPublicExportRecord,
  buildPublicShareUrl,
  countActiveModuleLinks,
  decodePublicConfig,
  encodePublicConfig,
  hasConfiguredLiveSync,
  parseGvizRowCount,
} from './publicConfig';

test('encodePublicConfig and decodePublicConfig round-trip settings safely', () => {
  const customSettings = {
    ...DEFAULT_SETTINGS,
    secretaryName: 'Drs. I Ketut Contoh, M.Si',
    spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz',
    modules: {
      ...DEFAULT_SETTINGS.modules,
      'e-risalah': { url: 'https://risalah.jembrana.go.id', openMode: 'iframe' as const },
      simpeg: { url: 'https://simpeg.jembrana.go.id', openMode: 'new_tab' as const },
    },
  };

  const encoded = encodePublicConfig(customSettings);
  assert.ok(encoded.length > 10);
  assert.ok(!encoded.includes('+'));
  assert.ok(!encoded.includes('/'));
  assert.ok(!encoded.includes('='));

  const decoded = decodePublicConfig(encoded);
  assert.ok(decoded);
  assert.equal(decoded.secretaryName, 'Drs. I Ketut Contoh, M.Si');
  assert.equal(decoded.spreadsheetId, '1AbCdEfGhIjKlMnOpQrStUvWxYz');
  assert.equal(decoded.modules?.['e-risalah']?.url, 'https://risalah.jembrana.go.id');
  assert.equal(decoded.modules?.['e-risalah']?.openMode, 'iframe');
});

test('decodePublicConfig returns null on invalid input', () => {
  assert.equal(decodePublicConfig(''), null);
  assert.equal(decodePublicConfig('%%%not-base64%%%'), null);
});

test('buildPublicShareUrl sanitizes custom securityPin before generating URL', () => {
  const settingsWithCustomPin = {
    ...DEFAULT_SETTINGS,
    securityPin: '998877',
    appsScriptUrl: 'https://script.google.com/macros/s/abc/exec',
  };

  const url = buildPublicShareUrl('https://portal.jembrana.go.id', '/', settingsWithCustomPin);
  assert.ok(url.startsWith('https://portal.jembrana.go.id/?portal='));

  const token = url.split('?portal=')[1];
  const decoded = decodePublicConfig(token);
  assert.equal(decoded?.securityPin, DEFAULT_DATABASE_RECORD.settings.securityPin);
  assert.equal(decoded?.appsScriptUrl, 'https://script.google.com/macros/s/abc/exec');
});

test('buildPublicExportRecord resets securityPin to default', () => {
  const record = {
    ...DEFAULT_DATABASE_RECORD,
    settings: {
      ...DEFAULT_SETTINGS,
      securityPin: '654321',
    },
  };
  const exported = buildPublicExportRecord(record);
  assert.equal(exported.settings.securityPin, DEFAULT_DATABASE_RECORD.settings.securityPin);
});

test('parseGvizRowCount extracts non-empty rows from Google gviz response', () => {
  const sample = `/*O_o*/
google.visualization.Query.setResponse({"version":"0.6","reqId":"0","status":"ok","sig":"123","table":{"cols":[{"id":"A","label":"No","type":"string"}],"rows":[{"c":[{"v":"01/RIS/2026"},{"v":"Paripurna"}]},{"c":[{"v":null},{"v":null}]},{"c":[{"v":"02/RIS/2026"},{"v":"Komisi I"}]}]}});`;
  assert.equal(parseGvizRowCount(sample), 2);
});

test('parseGvizRowCount throws clear error when gviz returns error status', () => {
  const errorResponse = `google.visualization.Query.setResponse({"version":"0.6","status":"error","errors":[{"reason":"access_denied","message":"Access denied"}]});`;
  assert.throws(() => parseGvizRowCount(errorResponse), /Access denied/);
});

test('applyPublicSettingsOverride merges partial settings without losing defaults', () => {
  const merged = applyPublicSettingsOverride(DEFAULT_DATABASE_RECORD, {
    secretaryName: 'Sekwan Baru',
    modules: {
      ...DEFAULT_SETTINGS.modules,
      sppd: { url: 'https://sppd.jembrana.go.id', openMode: 'new_tab' },
    },
  });

  assert.equal(merged.settings.secretaryName, 'Sekwan Baru');
  assert.equal(merged.settings.modules.sppd.url, 'https://sppd.jembrana.go.id');
  assert.equal(merged.settings.modules['e-risalah'].openMode, 'new_tab');
  assert.equal(countActiveModuleLinks(merged.settings), 4);
  assert.equal(hasConfiguredLiveSync(merged.settings), false);
});

test('empty module URLs fall back to permanent default URLs', () => {
  const merged = applyPublicSettingsOverride(DEFAULT_DATABASE_RECORD, {
    modules: {
      'e-risalah': { url: '', openMode: 'new_tab' },
      simpeg: { url: '', openMode: 'new_tab' },
      sppd: { url: '   ', openMode: 'new_tab' },
      'me-tamiu': { url: '', openMode: 'new_tab' },
    },
  });

  assert.equal(
    merged.settings.modules['e-risalah'].url,
    'https://e-risalah-dprd-kabupaten-jembrana.ai.studio/'
  );
  assert.equal(merged.settings.modules.simpeg.url, 'https://simpeg-setwan-jembrana.ai.studio');
  assert.equal(merged.settings.modules.sppd.url, 'https://S.id/E-PERAWAN-JEMBRANA');
  assert.equal(merged.settings.modules['me-tamiu'].url, 'https://maturtamu.vercel.app/');
  assert.equal(countActiveModuleLinks(merged.settings), 4);
});

test('old maturtamu.ai.studio URL migrates to vercel.app', () => {
  const migrated = applyPublicSettingsOverride(DEFAULT_DATABASE_RECORD, {
    modules: {
      ...DEFAULT_SETTINGS.modules,
      'me-tamiu': { url: 'https://maturtamu.ai.studio/', openMode: 'new_tab' },
    },
  });
  assert.equal(migrated.settings.modules['me-tamiu'].url, 'https://maturtamu.vercel.app/');
});

test('old default PIN 123456 migrates to current default password', () => {
  const migrated = applyPublicSettingsOverride(DEFAULT_DATABASE_RECORD, {
    securityPin: '123456',
  });
  assert.equal(migrated.settings.securityPin, 'kArinA123');

  const custom = applyPublicSettingsOverride(DEFAULT_DATABASE_RECORD, {
    securityPin: 'SandiBaru99',
  });
  assert.equal(custom.settings.securityPin, 'SandiBaru99');
});
