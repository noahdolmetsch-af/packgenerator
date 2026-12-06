// Bereich: Packen
import { describe, it, expect } from 'vitest';
import { levelOf, levelCounts } from '../src/lib/pack/stufen.js';

const item = (o = {}) => ({ id: 'x', name: 'X', ...o });
const why = (kind = 'cold') => ({ line: 'Below 6 °C', parts: [{ kind, text: 'Below 6 °C' }] });

describe('Stufen der Packliste', () => {
  it('Erste Hilfe ist Pflicht', () => {
    expect(levelOf(item(), { line: 'First aid', parts: [{ kind: 'aid', text: 'First aid' }] })).toBe('must');
  });
  it('alles im Block «Standard» ist Pflicht, auch ohne Regel-Zeile', () => {
    expect(levelOf(item({ sets: ['standard'] }), null)).toBe('must');
    expect(levelOf(item({ role: 'standard' }), null)).toBe('must');
  });
  it('was eine Regel gebracht hat, ist empfohlen', () => {
    expect(levelOf(item(), why('cold'))).toBe('advised');
    expect(levelOf(item(), why('rain'))).toBe('advised');
    expect(levelOf(item(), why('amount'))).toBe('advised');
  });
  it('«Zu Hause lassen» ist optional und schlägt eine Regel, nur Pflicht schlägt es', () => {
    expect(levelOf(item({ leaveHome: true }), null)).toBe('optional');
    expect(levelOf(item({ leaveHome: true }), why('rain'))).toBe('optional');
    expect(levelOf(item({ leaveHome: true, sets: ['standard'] }), null)).toBe('must');
  });
  it('ein Teil ohne Regel und ohne Marke hat keine Stufe (nichts erfunden)', () => {
    expect(levelOf(item(), null)).toBeNull();
    expect(levelOf(item(), { line: '', parts: [] })).toBeNull();
    expect(levelOf(null, why())).toBeNull();
  });
  it('zählt die Stufen einer Liste', () => {
    const items = [item({ id: 'a', sets: ['standard'] }), item({ id: 'b' }), item({ id: 'c', leaveHome: true }), item({ id: 'd' })];
    const trip = { entries: [{ itemId: 'a' }, { itemId: 'b' }, { itemId: 'c' }, { itemId: 'd' }, { itemId: 'gone' }] };
    expect(levelCounts(trip, items, { b: why('rain') })).toEqual({ must: 1, advised: 1, optional: 1, own: 1 });
  });
});
