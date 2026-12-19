// Bereich: Ich, Daten und Sicherung
// Backup-Datei nicht lesbar: der Grund wird benannt (Noah 19.12.2026). Reine Funktion aus dem Fehler und der Datei.
import { describe, it, expect } from 'vitest';
import { readFailure, readFailureName } from '../src/lib/backupreaderr.js';

const err = (name, message = '') => Object.assign(new Error(message), { name });

describe('readFailure', () => {
  it('an empty file is empty, whatever the error', () => {
    expect(readFailure(err('SyntaxError'), { size: 0 })).toBe('empty');
  });
  it('a JSON that ends too early means the file is cut off', () => {
    expect(readFailure(new SyntaxError('Unexpected end of JSON input'), { size: 5 })).toBe('broken');
  });
  it('a file that is no JSON at all keeps the plain sentence', () => {
    expect(readFailure(new SyntaxError("Unexpected token 'h', \"this is not json\" is not valid JSON"), { size: 16 })).toBe('other');
    expect(readFailure(new SyntaxError('JSON Parse error: Unexpected EOF'), { size: 5 })).toBe('broken');
  });
  it('the device could not open or read the file', () => {
    for (const n of ['NotReadableError', 'NotFoundError', 'SecurityError', 'AbortError']) expect(readFailure(err(n), { size: 5 })).toBe('unreadable');
  });
  it('a string or memory limit means too big for this device', () => {
    expect(readFailure(new RangeError('Invalid string length'), { size: 5 })).toBe('memory');
    expect(readFailure(err('Error', 'Out of memory'), { size: 5 })).toBe('memory');
  });
  it('anything else stays the old plain sentence', () => {
    expect(readFailure(new TypeError('x is not a function'), { size: 5 })).toBe('other');
    expect(readFailure(undefined, undefined)).toBe('other');
  });
});

describe('readFailureName', () => {
  it('gives the error name for the end of the line, nothing for a bare Error', () => {
    expect(readFailureName(err('NotReadableError'))).toBe('NotReadableError');
    expect(readFailureName(new Error('x'))).toBe('');
    expect(readFailureName(null)).toBe('');
  });
});
