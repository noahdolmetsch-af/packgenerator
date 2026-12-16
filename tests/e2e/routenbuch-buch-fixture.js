// Bereich: Rennen
// An invented book file (the shape of the finished book data, all names made up) for the unit and browser tests and the pictures.
export function inventedBook() {
  const k0 = 0, k1 = 300, step = 0.1;
  const n = Math.round((k1 - k0) / step) + 1;
  const ele = [], cum = [];
  let up = 0;
  for (let i = 0; i < n; i++) {
    const km = i * step;
    const e = Math.round(900 + 500 * Math.sin(km / 24) + 120 * Math.sin(km / 5));
    if (i > 0 && e > ele[i - 1]) up += e - ele[i - 1];
    ele.push(e);
    cum.push(up);
  }
  const pois = [];
  let id = 0;
  const add = (p) => pois.push({ n: id++, conf: 'ok', src: 'osm', phone: '', hours: '', off: 0, lat: 46.5 + p.km / 300, lon: 8 + p.km / 100, ...p });
  const FOOD = [['Bäckerei', 'Bäckerei Sonnmatt'], ['Dorfladen', 'Dorfladen Riedli'], ['Restaurant', 'Gasthaus Alpenblick'], ['Tankstelle/Shop', 'Shop Passhöhe'], ['Café', 'Café Zur Brücke']];
  for (let km = 3; km < 296; km += 6.5) {
    const [sub, name] = FOOD[Math.round(km) % FOOD.length];
    const oh = { wf: km % 3 < 1 ? 5 : 0, wm: 5, wa: km % 4 < 1 ? 2 : 5, sa: 1, so: km % 5 < 2 ? 1 : 0, sf: 0, nt: 0, sp: 0, h24: 0 };
    add({ kind: 'food', sub, name: `${name} ${Math.round(km)}`, km: Math.round(km * 10) / 10, off: Math.round(km * 7) % 400, oh, phone: km % 2 < 1 ? '+41 55 000 00 00' : '' });
  }
  add({ kind: 'food', sub: 'Dorfladen', name: 'Dorfladen Doppel', km: 9.7, off: 150, oh: { wf: 5, wm: 5, wa: 5, sa: 1, so: 0, sf: 0, nt: 0, sp: 0, h24: 0 } });
  add({ kind: 'food', sub: 'Kiosk', name: 'Kiosk Weit', km: 50, off: 1800, w: 1, hours: 'Mo–Fr 8–12' });
  for (let km = 5; km < 290; km += 17) add({ kind: 'water', sub: km % 2 ? 'Brunnen' : 'Quelle', name: '', km, off: Math.round(km * 3) % 200, conf: km % 3 ? 'ok' : 'mid' });
  for (let km = 20; km < 290; km += 38) {
    add({ kind: 'sleep', sub: 'Hotel', name: `Hotel Seeblick ${km}`, km, off: 300, phone: '+41 55 000 11 11', lx: km % 2 ? 3 : 2, st: 4, spa: km % 2 ? 1 : 0, top: km === 58 ? 1 : km === 134 ? 2 : km % 2 ? 1 + Math.round(km / 38) : 0, webs: 'hotel.example', call: km === 20 || km === 134 ? `Nachtziel Tag ${km === 20 ? 1 : 2}: Zimmer, späte Ankunft` : '' });
    add({ kind: 'sleep', sub: 'Pension', name: `Pension Edelweiss ${km}`, km: km + 0.5, off: 500, lx: 1, hours: 'ab 16 Uhr' });
  }
  add({ kind: 'sleep', sub: 'Unterstand', name: 'Hütte Nord', km: 60, off: 900 });
  add({ kind: 'other', sub: 'Bahnhof (Ausstieg)', name: 'Bahnhof Talstation', km: 95, off: 800 });
  add({ kind: 'other', sub: 'Bahnhof (Ausstieg)', name: 'Bahnhof Mitte', km: 180, off: 500 });
  add({ kind: 'bike', sub: 'Velowerkstatt', name: 'Velo Muster', km: 40, off: 400, oh: { wf: 0, wm: 5, wa: 5, sa: 1, so: 0, sf: 0, nt: 0, sp: 0, h24: 0 } });
  add({ kind: 'bike', sub: 'Pumpe', name: '', km: 120, off: 100 });
  const climbs = [
    { k0: 8, k1: 30, gain: 600, e0: 900, e1: 1500, avg: 2.7, max: 8.1, name: 'Muster-Pass' },
    { k0: 95, k1: 120, gain: 450, e0: 1000, e1: 1450, avg: 1.8, max: 6.2, name: '' },
    { k0: 200, k1: 230, gain: 700, e0: 900, e1: 1600, avg: 2.3, max: 9.4, name: 'Beispiel-Joch' },
  ];
  // an invented line of the route (every 0.5 km, roughly eastwards at 46.8 N) for the light of the time plan
  const rt = Array.from({ length: Math.round((k1 - k0) / 0.5) + 1 }, (_, i) => [46.8, 8 + (i * 0.5) / 76]);
  return { k0, k1, g0: 0, step, ele, cum, climbs, pois, rt, rtStep: 0.5, meta: { title: 'Muster-Buch', sectors: [{ n: 1, a: 0, b: 150 }, { n: 2, a: 150, b: 300 }] } };
}
