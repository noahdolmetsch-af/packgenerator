// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { loadSkiTrain, lastOf, clearSkiTrain } from '../src/lib/skivorschlaege/skifahrplan.js';

const near = { stations: [{ name: 'Beispiel Talstation', distance: 320, icon: 'bus' }, { name: 'Beispiel Bahnhof', distance: 900, icon: 'train' }] };
const conn = (dep, arr) => ({ from: { departure: `2026-12-19T${dep}:00+0100` }, to: { arrival: `2026-12-19T${arr}:00+0100` }, duration: '00d01:30:00', transfers: 1, products: ['IR 15', 'S 5'] });
const fakeFetch = (log) => async (url) => {
  log.push(String(url));
  const u = decodeURIComponent(String(url));
  const json = u.includes('/locations') ? near : u.includes('from=Zürich') ? { connections: [conn('06:02', '07:40'), conn('06:32', '08:10')] } : { connections: [conn('16:10', '17:50'), conn('18:40', '20:10'), conn('17:40', '19:10')] };
  return { ok: true, json: async () => json };
};

describe('ski timetable', () => {
  it('finds the stop, the trains there and the last one back, and sends only the start of the route', async () => {
    clearSkiTrain();
    const log = [];
    const r = await loadSkiTrain({ home: 'Zürich HB', start: [46.51234, 7.54321], date: '2026-12-19' }, { fetcher: fakeFetch(log) });
    expect(r.stop.name).toBe('Beispiel Bahnhof'); // trains first
    expect(r.out.map((c) => c.dep)).toEqual(['06:02', '06:32']);
    expect(r.back.dep).toBe('18:40');
    expect(log[0]).toContain('x=46.512');
    expect(log.join(' ')).not.toMatch(/home|lat=/);
    expect(log.length).toBe(3);
  });

  it('keeps the answer in memory for a while and asks again with force', async () => {
    clearSkiTrain();
    const log = [];
    const a = { home: 'Zürich HB', start: [46.5, 7.5], date: '2026-12-19' };
    await loadSkiTrain(a, { fetcher: fakeFetch(log), now: 1000 });
    await loadSkiTrain(a, { fetcher: fakeFetch(log), now: 2000 });
    expect(log.length).toBe(3);
    await loadSkiTrain(a, { fetcher: fakeFetch(log), now: 3000, force: true });
    expect(log.length).toBe(6);
  });

  it('says so without a home station, without a stop and on an error', async () => {
    expect((await loadSkiTrain({ home: '', start: [46, 7], date: '2026-12-19' })).none).toBe(true);
    const empty = await loadSkiTrain({ home: 'X', start: [46.1, 7.1], date: '2026-12-19' }, { fetcher: async () => ({ ok: true, json: async () => ({ stations: [] }) }), force: true });
    expect(empty.none).toBe(true);
    const bad = await loadSkiTrain({ home: 'X', start: [46.2, 7.2], date: '2026-12-19' }, { fetcher: async () => ({ ok: false, status: 500 }), force: true });
    expect(bad.error).toBe(true);
  });

  it('knows the home station is the stop', async () => {
    clearSkiTrain();
    const r = await loadSkiTrain({ home: 'Beispiel Bahnhof', start: [46.3, 7.3], date: '2026-12-19' }, { fetcher: fakeFetch([]) });
    expect(r.same).toBe(true);
    expect(r.out).toEqual([]);
    expect(lastOf([])).toBeNull();
  });
});
