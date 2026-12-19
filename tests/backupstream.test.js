// Bereich: Ich, Daten und Sicherung
import { describe, it, expect } from 'vitest';
import { readBackupJson } from '../src/lib/backupstream.js';

// invented rows: unicode, escapes, nesting, numbers, null, booleans
const rows = (n, tag) =>
  Array.from({ length: n }, (_, i) => ({
    id: `${tag}-${i}`,
    name: `Zeile ${i} «mit» Umlaut ü ö ä, Emoji 🚲 und \\ Backslash, "Anführung", {Klammer} [Liste]`,
    n: i * 1.5 - 7,
    big: 1e21,
    off: i % 2 === 0,
    none: null,
    nested: { a: [1, 2, { b: 'x}]' }], c: '' },
    list: [],
  }));
const sample = () => ({
  app: 'pack-generator',
  schemaVersion: 36,
  exportedAt: '2026-12-19T10:00:00.000Z',
  tables: { trips: rows(5, 't'), items: rows(40, 'i'), empty: [], settings: [{ key: 'k', value: 'v' }] },
});
const fileOf = (text) => new File([text], 'x.json');
// cut at every byte: the smallest file, so that a multi-byte letter is split in every possible place
const TINY = { app: 'pack-generator', tables: { a: [{ s: 'üö🚲«x»', n: -1.5e-3 }, { t: [true, null] }], b: [] } };

describe('backupstream: big files are read in pieces and give the same object as JSON.parse', () => {
  for (const [label, text] of [
    ['compact', JSON.stringify(sample())],
    ['pretty (old files)', JSON.stringify(sample(), null, 2)],
    ['crlf and a byte order mark', '\ufeff' + JSON.stringify(sample(), null, 2).replace(/\n/g, '\r\n')],
  ]) {
    for (const slice of [7, 64, 1000, 1 << 20]) {
      it(`${label}, slices of ${slice} bytes`, async () => {
        const got = await readBackupJson(fileOf(text), { big: 0, slice });
        expect(got).toEqual(JSON.parse(text.replace(/^\ufeff/, '')));
      });
    }
  }

  it('reads a locked file (one long string) and a plain number at the end', async () => {
    const locked = { app: 'pack-generator', locked: 'aes-gcm-pbkdf2', v: 1, data: 'QUJD'.repeat(5000), exportedAt: null, n: 12 };
    const text = JSON.stringify(locked);
    expect(await readBackupJson(fileOf(text), { big: 0, slice: 333 })).toEqual(locked);
    expect(await readBackupJson(fileOf('12'), { big: 0, slice: 1 })).toBe(12);
    expect(await readBackupJson(fileOf('{"a":"b\\"c","d":[1,2]}'), { big: 0, slice: 1 })).toEqual({ a: 'b"c', d: [1, 2] });
  });

  it('a letter split between two slices is not damaged (slices of 1 byte)', async () => {
    const text = JSON.stringify(TINY);
    expect(await readBackupJson(fileOf(text), { big: 0, slice: 1 })).toEqual(TINY);
  });

  it('small files take the old way', async () => {
    const text = JSON.stringify(sample());
    expect(await readBackupJson(fileOf(text))).toEqual(sample());
  });

  it('a cut or damaged file is a SyntaxError, an empty one too', async () => {
    const text = JSON.stringify(sample(), null, 2);
    for (const bad of [text.slice(0, text.length - 40), text.slice(0, 500), '', '{"tables": {"a": [{"x": 1},]}}', '{"a": tru}', text + ' junk']) {
      await expect(readBackupJson(fileOf(bad), { big: 0, slice: 50 })).rejects.toBeInstanceOf(SyntaxError);
    }
  });

  it('reports progress up to 1', async () => {
    const seen = [];
    const text = JSON.stringify(sample());
    await readBackupJson(fileOf(text), { big: 0, slice: 500, onProgress: (p) => seen.push(p) });
    expect(seen.at(-1)).toBe(1);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
  });

  it('a file of about 20 MB is read in the default pieces and equals JSON.parse', async () => {
    const data = { app: 'pack-generator', schemaVersion: 36, tables: { activities: rows(60000, 'a') } };
    const text = JSON.stringify(data, null, 2);
    expect(text.length).toBeGreaterThan(16 * 1024 * 1024);
    const got = await readBackupJson(fileOf(text));
    expect(got.tables.activities.length).toBe(60000);
    expect(got).toEqual(JSON.parse(text));
  }, 60000);
});
