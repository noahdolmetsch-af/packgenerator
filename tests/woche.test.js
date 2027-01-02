// «Woche planen» WP1–WP4: the rules of the week (lib/woche.js). Fictional data only.
import { describe, it, expect } from 'vitest';
import { buildWeek, cleanItem, itemsOf, cleanAway, awayOf, applyAway, planMonday, skipFor, calEntries, dotsOf, freeDay, KINDS, takeSuggestion, googleWeek } from '../src/lib/woche.js';
import { easter, holidaysOf, holidayOn, lastSunday, seasonOf } from '../src/lib/woche/kalender.js';
import { lastWeekLine } from '../src/lib/woche/words.js';
import { PLACES, BAR_PLACES, pageOf, placeOf, PLACE_TABS, tabOf } from '../src/lib/nav.js';

const MON = '2026-10-19';
const base = { monday: MON, today: '2026-10-20', actName: (id) => `act ${id}` };

describe('planMonday', () => {
  it('plans this week on weekdays and the next one from Saturday on', () => {
    expect(planMonday('2026-10-20')).toBe(MON); // Tuesday
    expect(planMonday('2026-10-23')).toBe(MON); // Friday
    expect(planMonday('2026-10-24')).toBe('2026-10-26'); // Saturday
    expect(planMonday('2026-10-25')).toBe('2026-10-26'); // Sunday
  });
});

describe('items and holidays', () => {
  it('cleans own items: a date needs a day, a to-do may wait without one', () => {
    expect(cleanItem({ title: '  ' })).toBeNull();
    expect(cleanItem({ kind: 'todo', title: 'Order a tube' }).day).toBeNull();
    // «Planen als verbindende Mitte» 4a: the time needed of a to-do (5–480 min); nothing for other kinds or silly values
    expect(cleanItem({ kind: 'todo', title: 'Sort receipts', mins: '30' }).mins).toBe(30);
    expect(cleanItem({ kind: 'todo', title: 'Sort receipts', mins: 2 }).mins).toBeUndefined();
    expect(cleanItem({ kind: 'todo', title: 'Sort receipts', mins: 9999 }).mins).toBeUndefined();
    // «Planen 2a»: a date may have a length too (a planned ride), the same limits; a bike job has none
    expect(cleanItem({ kind: 'date', title: 'Dentist', day: '2026-10-20', mins: 30 }).mins).toBe(30);
    expect(cleanItem({ kind: 'date', title: 'Dentist', day: '2026-10-20', mins: 2 }).mins).toBeUndefined();
    expect(cleanItem({ kind: 'bike', title: 'Oil the chain', mins: 30 }).mins).toBeUndefined();
    expect(itemsOf([{ kind: 'date', title: 'Dentist' }, { kind: 'date', title: 'Tennis', day: MON, time: '18:00' }])).toHaveLength(1);
  });
  it('a holiday defaults its follow-ups by type (Noah 4a: all suggested, all deselectable)', () => {
    const bike = cleanAway({ from: '2026-10-23', to: '2026-10-25', type: 'bike' });
    expect(bike).toMatchObject({ pause: true, service: true, pack: true, shift: false });
    const off = cleanAway({ from: '2026-10-23', type: 'off' });
    expect(off).toMatchObject({ to: '2026-10-23', service: false, pack: false });
    expect(cleanAway({ from: '2026-10-25', to: '2026-10-23' }).to).toBe('2026-10-25');
    expect(awayOf([{ from: 'x' }])).toEqual([]);
  });
  it('applyAway adds the packing to-do the day before and moves dated to-dos after the holidays', () => {
    const a = cleanAway({ id: 'a1', from: '2026-10-23', to: '2026-10-25', title: 'Jura weekend', shift: true });
    const items = [cleanItem({ id: 't1', kind: 'todo', title: 'Backup photos', day: '2026-10-24' }), cleanItem({ id: 'd1', kind: 'date', title: 'Dentist', day: '2026-10-24' })];
    const out = applyAway(a, items, (k, title) => k.replace('{title}', title)).items;
    expect(out.find((x) => x.id === 't1').day).toBe('2026-10-26');
    expect(out.find((x) => x.id === 'd1').day).toBe('2026-10-24'); // dates stay
    const pack = out.find((x) => x.ref === 'pack:a1');
    expect(pack).toMatchObject({ kind: 'todo', day: '2026-10-22', title: 'Prepare the packing list: Jura weekend' });
    expect(applyAway(a, out).items.filter((x) => x.ref === 'pack:a1')).toHaveLength(1); // not twice
  });
});

describe('buildWeek', () => {
  const away = awayOf([{ id: 'a1', from: '2026-10-23', to: '2026-10-25', title: 'Jura weekend', type: 'bike' }]);
  const sessions = [
    { id: 's1', day: '2026-10-20', kind: 'bike', name: 'Intervals', mins: 60 },
    { id: 's2', day: '2026-10-21', kind: 'bike', name: '', mins: 120 },
    { id: 's3', day: '2026-10-24', kind: 'bike', name: 'Long ride', mins: 180 },
  ];
  const items = itemsOf([
    { id: 'd1', kind: 'date', title: 'Dentist', day: '2026-10-21', time: '07:45' },
    { id: 't1', kind: 'todo', title: 'Order a tube', day: '2026-10-20' },
    { id: 't2', kind: 'todo', title: 'Backup photos' },
  ]);
  const care = [{ bikeId: 'b1', bikeName: 'Gravel', key: 'km:chain', part: 'chain', name: 'Measure the chain' }];
  const w = buildWeek({ ...base, items, away, sessions, care, acts: [{ day: '2026-10-20', kind: 'bike' }], fixed: [{ id: 'f1', actId: 'yoga', wd: 4, time: '07:00' }], cal: calEntries([{ id: 'g1', title: 'Team lunch', day: '2026-10-22', time: '12:00', src: 'google' }]), goalHours: 7 });

  it('puts every kind on its day, sorted by time', () => {
    const tue = w.days[1];
    expect(tue.today).toBe(true);
    expect(tue.entries.map((e) => e.id)).toEqual(['tr:s1', 't1']);
    expect(tue.entries[0].done).toBe(true); // a Strava ride on the day ticks the session
    expect(w.days[2].entries.map((e) => e.kind)).toEqual(['date', 'sport']); // 07:45 first
    expect(w.days[3].entries.map((e) => e.id)).toEqual(['fx:f1', 'cal:g1']); // Thursday: Aktiv's fixed date, the outside calendar
    expect(w.days[3].entries[1].sub.src).toBe('google');
  });
  it('holidays pause the training plan and show on their days', () => {
    expect(w.days[5].entries.map((e) => e.kind)).toEqual(['away']);
    expect(w.paused.map((p) => p.ref)).toEqual(['drop:s3']);
    expect(w.suggestions.find((s) => s.ref === 'drop:s3').act).toBe('drop');
    expect(w.sums).toMatchObject({ sessions: 3, mins: 180, goalMins: 420, dates: 2, todos: 1 });
    expect(w.sums.away).toEqual(['2026-10-23', '2026-10-24', '2026-10-25']);
  });
  it('suggests undated to-dos and bike care, the bike before the holidays', () => {
    const todo = w.suggestions.find((s) => s.ref === 'todo:t2');
    expect(todo.day >= '2026-10-20' && todo.day < '2026-10-23').toBe(true);
    const bike = w.suggestions.find((s) => s.ref === 'bike:b1:km:chain');
    expect(bike.day < '2026-10-23').toBe(true);
    expect(bike.sub).toMatchObject({ bike: 'Gravel', before: 'Jura weekend' });
  });
  it('a source switched off gives no suggestions, and the count stays for the switch (Noah 2.11.2026 «a»)', () => {
    const all = buildWeek({ ...base, items, care });
    expect(all.sources.todo).toBeGreaterThan(0);
    expect(all.sources.bike).toBeGreaterThan(0);
    const off = buildWeek({ ...base, items, care, sgOff: ['bike'] });
    expect(off.suggestions.some((s) => s.source === 'bike')).toBe(false);
    expect(off.suggestions.some((s) => s.source === 'todo')).toBe(true);
    expect(off.sources.bike).toBe(all.sources.bike);
  });
  it('a suggestion put away for good stays away in every week (Noah 2.11.2026 «b»)', () => {
    const sgNever = [{ ref: 'todo:t2', title: 'x' }];
    expect(buildWeek({ ...base, items, sgNever }).suggestions.some((s) => s.ref === 'todo:t2')).toBe(false);
    expect(buildWeek({ ...base, monday: '2026-10-26', items, sgNever }).suggestions.some((s) => s.ref === 'todo:t2')).toBe(false);
  });
  it('season ideas: renamed, deleted and own ones with months (also over the new year) (Noah 2.11.2026 «c»)', () => {
    const cfg = { std: { winter: { title: 'Wax the chain' }, ski: { hidden: true } }, own: [{ id: 'o1', title: 'Check the tent', from: 11, to: 2 }, { id: 'bad', title: '', from: 1, to: 2 }] };
    const nov = seasonOf('2026-11-23', cfg);
    expect(nov.find((x) => x.key === 'winter').title).toBe('Wax the chain');
    expect(nov.some((x) => x.key === 'ski')).toBe(false);
    expect(nov.find((x) => x.key === 'o1')).toMatchObject({ title: 'Check the tent', ref: 'season:o1:2026' });
    expect(nov.some((x) => x.key === 'bad')).toBe(false);
    expect(seasonOf('2026-01-12', cfg).some((x) => x.key === 'o1')).toBe(true);
    expect(seasonOf('2026-06-15', cfg).some((x) => x.key === 'o1')).toBe(false);
    expect(seasonOf('2026-11-23').find((x) => x.key === 'winter').title).toBeNull();
  });
  it('a planned bike job is no suggestion any more; a skipped suggestion waits a week', () => {
    const planned = itemsOf([...items, { kind: 'bike', title: 'Measure the chain', day: '2026-10-21', bikeId: 'b1', part: 'km:chain' }]);
    expect(buildWeek({ ...base, items: planned, care }).suggestions.some((s) => s.kind === 'bike')).toBe(false);
    const no = skipFor([], 'todo:t2', MON);
    expect(buildWeek({ ...base, items, no }).suggestions.some((s) => s.ref === 'todo:t2')).toBe(false);
    expect(buildWeek({ ...base, monday: '2026-10-26', items, no }).suggestions.some((s) => s.ref === 'todo:t2')).toBe(true);
  });
  it('hidden kinds leave the days and the suggestions, the sums stay', () => {
    const h = buildWeek({ ...base, items, care, hide: ['todo', 'bike'] });
    expect(h.days.flatMap((d) => d.entries).some((e) => e.kind === 'todo')).toBe(false);
    expect(h.suggestions).toEqual([]);
    expect(h.sums.todos).toBe(1);
  });
  it('dots: one per kind of a day; freeDay skips holidays', () => {
    expect(dotsOf(w.days[2])).toEqual(['date', 'sport']);
    expect(freeDay(w.days, '2026-10-23', away)).toBeNull();
    expect(KINDS).toHaveLength(5);
  });
});

describe('the place «Woche» (Noah 1a)', () => {
  it('is a place next to Heute; the phone bar keeps five', () => {
    // N1 «Neue Leiste» (Noah 20.10.2026 «2a»): Heute · Planen · Touren · Auswerten · Velos; Material shares the slot of Velos
    expect(PLACES.map((p) => p.key)).toEqual(['today', 'week', 'trips', 'bikes', 'analysis', 'weather', 'kurse', 'hoeren', 'quick']); // «Kursblick» and «Hören» (Noah «5b» 01.01.2027); V5 (Noah 21.11.2026): Material is part of Velos und Material; V4a (Noah 21.11.2026): Aktiv is part of Woche, Auswerten is a place of its own // «Quick Links» (Noah 28.10.2026 «3a»): a sixth place
    expect(BAR_PLACES.map((p) => p.key)).toEqual(['today', 'week', 'trips', 'bikes', 'analysis']);
    expect(pageOf('#/week')).toBe('week');
    expect(pageOf('#/week/plan')).toBe('week');
    expect(placeOf('week')).toBe('week');
    // «Ganze App neu denken» Schritt 11 (Noah 18.11.2026): eleven tabs became three, every old page is a chip (`subs`) under one of them
    expect(PLACE_TABS.week.map((x) => x.key)).toEqual(['week', 'training', 'notes', 'alltag']);
    expect(PLACE_TABS.week.flatMap((x) => x.subs.map((s) => s.key)).sort()).toEqual(['agenda', 'alltag', 'compass', 'day', 'flowhome', 'frei', 'impulse', 'inbox', 'links', 'meditation', 'notes', 'remember', 'rest', 'sports', 'tagebuch', 'training', 'week', 'wochenplan', 'ziele']); // Woche covers plan and away; «Mein Tag» (day) is one more chip
    expect(tabOf('week', '#/week')).toBe('week');
    expect(tabOf('week', '#/week/plan')).toBe('week'); // UI-Ziele #6: one tap from the week
    expect(tabOf('week', '#/week/away')).toBe('week');
  });
});

describe('content (Noah 18.10.2026 «1a 2a 3b 4a 5a»)', () => {
  it('knows the holidays of Zürich and the season hints of a week', () => {
    expect(easter(2026)).toBe('2026-04-05');
    expect(easter(2027)).toBe('2027-03-28');
    expect(holidaysOf(2026).map((h) => h.day)).toEqual(['2026-01-01', '2026-01-02', '2026-04-03', '2026-04-06', '2026-05-01', '2026-05-14', '2026-05-25', '2026-08-01', '2026-12-25', '2026-12-26']);
    expect(holidayOn('2026-05-14')).toBe('ascension');
    expect(holidayOn('2026-05-15')).toBeNull();
    expect(lastSunday(2026, 10)).toBe('2026-10-25');
    expect(seasonOf(MON).map((x) => x.key)).toEqual(['lights', 'winter']);
    expect(seasonOf('2026-07-06')).toEqual([]);
    const w = buildWeek({ ...base, monday: '2026-05-11', today: '2026-05-11' });
    expect(w.days[3].holiday).toBe('ascension');
  });
  it('a long ride on a rainy day is suggested for the driest free day (1a)', () => {
    const forecast = { days: [
      { date: '2026-10-21', max: 9, rain: 'rain', rainPct: 90 },
      { date: '2026-10-22', max: 12, rain: 'none', rainPct: 5 },
      { date: '2026-10-24', max: 15, rain: 'none', rainPct: 0 },
    ] };
    const sessions = [{ id: 'L', day: '2026-10-21', kind: 'bike', name: 'Long ride', mins: 180, zone: 2 }];
    const w = buildWeek({ ...base, sessions, forecast });
    expect(w.days[2].wx).toMatchObject({ wet: true });
    const s = w.suggestions.find((x) => x.ref === 'wx:L');
    expect(s).toMatchObject({ act: 'move', day: '2026-10-24', kind: 'sport' }); // Saturday beats Thursday
    expect(takeSuggestion(s, { sessions }).sessions[0].day).toBe('2026-10-24');
    expect(buildWeek({ ...base, sessions: [{ ...sessions[0], mins: 60 }], forecast }).suggestions.some((x) => x.act === 'move')).toBe(false);
  });
  it('hints on the load and last week in one line (2a, 3b)', () => {
    const sessions = [
      { id: 'a', day: '2026-10-20', kind: 'bike', mins: 60, zone: 4 },
      { id: 'b', day: '2026-10-21', kind: 'run', mins: 160, zone: 2 },
      { id: 'p', day: '2026-10-13', kind: 'bike', mins: 60 },
      { id: 'q', day: '2026-10-15', kind: 'bike', mins: 60 },
    ];
    const acts = [{ day: '2026-10-13', kind: 'bike', km: 31.6, movingS: 3600 }, { day: '2026-10-20', kind: 'bike', km: 40, movingS: 5400 }];
    // «Woche planen einfacher» 07.12.2026: «more than usual» is measured against the usual week (60 min here), not against the few rides of last week
    const w = buildWeek({ ...base, sessions, acts, usualMins: 60 });
    expect(w.review).toEqual({ planned: 2, done: 1, rides: 1, km: 32, mins: 60, todos: 0 });
    expect(w.hints.map((h) => h.key)).toEqual(['twoHard', 'jump']);
    expect(w.hints[1]).toEqual({ key: 'jump', usual: 60 });
    expect(buildWeek({ ...base, sessions, acts }).hints.map((h) => h.key)).toEqual(['twoHard']); // no usual week known: no «much more» hint, never a bogus percentage
    expect(buildWeek({ ...base, sessions, acts, usualMins: 600 }).hints.map((h) => h.key)).toEqual(['twoHard']);
    expect(w.hints[0].day).toBe('2026-10-21');
    expect(buildWeek({ ...base, monday: '2026-07-06', today: '2026-07-06' }).review).toBeNull();
  });
  it('to-dos before a trip, each once (5a); season hints taken once a year', () => {
    const trips = [{ id: 'T', title: 'Jura', startDate: '2026-10-24', days: 2 }];
    const w = buildWeek({ ...base, trips });
    const tour = w.suggestions.filter((x) => x.ref.startsWith('tour:T:'));
    expect(tour.map((x) => [x.tour.what, x.day])).toEqual([['pack', '2026-10-23'], ['wx', '2026-10-23'], ['bike', '2026-10-22']]);
    const items = takeSuggestion(tour[0], { items: [] }, tour[0].day, 'Packing list: Jura').items;
    expect(items[0]).toMatchObject({ kind: 'todo', ref: 'tour:T:pack', day: '2026-10-23' });
    expect(buildWeek({ ...base, trips, items: itemsOf(items) }).suggestions.some((x) => x.ref === 'tour:T:pack')).toBe(false);
    const season = w.suggestions.find((x) => x.season === 'lights');
    const kept = itemsOf(takeSuggestion(season, { items: [] }, season.day, 'lights').items);
    expect(buildWeek({ ...base, items: kept }).suggestions.some((x) => x.season === 'lights')).toBe(false);
  });
});

// Paket B: Google Kalender und Aufgaben (db.gEvents / db.gTasks) through agenda.js weekItems / undatedTasks
describe('Google calendar and tasks in the week', () => {
  const events = [
    { id: 'main|e1', gid: 'e1', cal: 'main', title: 'Dentist', allDay: false, day: '2026-10-21', start: '2026-10-21T07:30:00Z', end: '2026-10-21T08:00:00Z' },
    { id: 'main|e2', gid: 'e2', cal: 'main', title: 'Jura weekend', allDay: true, day: '2026-10-24', lastDay: '2026-10-25' },
    { id: 'main|e3', gid: 'e3', cal: 'main', title: 'Next week', allDay: true, day: '2026-10-27' },
  ];
  const tasks = [
    { id: 't1', list: 'l', title: 'Pump the tyres', due: '2026-10-22', done: false },
    { id: 't2', list: 'l', title: 'Order brake pads', due: null, done: false },
    { id: 't3', list: 'l', title: 'Old', due: null, done: true },
  ];
  const on = { calendar: true, tasks: true };
  it('reads only what is switched on', () => {
    expect(googleWeek({ events, tasks, prefs: {} }, MON)).toEqual({ cal: [], todos: [], open: [] });
    const g = googleWeek({ events, tasks, prefs: { calendar: true } }, MON);
    expect(g.cal.length).toBe(3); // the dentist and two days of the weekend; next week is left out
    expect(g.todos).toEqual([]);
    expect(g.open).toEqual([]);
  });
  it('events are dates with their time, tasks with a day are to-dos, open tasks are suggestions', () => {
    const w = buildWeek({ ...base, google: { events, tasks, prefs: on } });
    const wed = w.days.find((d) => d.day === '2026-10-21');
    expect(wed.entries.find((e) => e.title === 'Dentist')).toMatchObject({ kind: 'date', time: '09:30', sub: { src: 'google' } });
    expect(w.days.find((d) => d.day === '2026-10-25').entries.find((e) => e.title === 'Jura weekend')).toMatchObject({ kind: 'date', allDay: true });
    expect(wed.entries.find((e) => e.title === 'Dentist').allDay).toBeUndefined();
    expect(w.days.find((d) => d.day === '2026-10-22').entries.find((e) => e.title === 'Pump the tyres')).toMatchObject({ kind: 'todo', sub: { src: 'google-tasks' } });
    const s = w.suggestions.find((x) => x.ref === 'gtask:t2');
    expect(s).toMatchObject({ kind: 'todo', title: 'Order brake pads', act: 'take' });
    expect(w.suggestions.some((x) => x.ref === 'gtask:t3')).toBe(false);
    // taken: an own to-do of that day; the suggestion does not come back
    const items = itemsOf(takeSuggestion(s, { items: [] }, '2026-10-23').items);
    expect(items[0]).toMatchObject({ kind: 'todo', title: 'Order brake pads', day: '2026-10-23' });
    expect(buildWeek({ ...base, items, google: { events, tasks, prefs: on } }).suggestions.some((x) => x.ref === 'gtask:t2')).toBe(false);
    // skipped for this week
    expect(buildWeek({ ...base, no: skipFor([], 'gtask:t2', MON), google: { events, tasks, prefs: on } }).suggestions.some((x) => x.ref === 'gtask:t2')).toBe(false);
  });
});

// Gesamttest 20.10.2026 B6: the same job on two bikes is told apart by the bike in its title
describe('buildWeek: the same bike job twice', () => {
  it('carries the bike name in the title, only when the job is there twice', () => {
    const care = [
      { bikeId: 'test_data_wk_a', bikeName: 'Demo A', key: 'time:di2', part: 'di2', name: 'Charge the gear battery' },
      { bikeId: 'test_data_wk_b', bikeName: 'Demo B', key: 'time:di2', part: 'di2', name: 'Charge the gear battery' },
      { bikeId: 'test_data_wk_a', bikeName: 'Demo A', key: 'km:chain', part: 'chain', name: 'Measure the chain' },
    ];
    const w = buildWeek({ ...base, items: [], away: [], sessions: [], care });
    const bike = w.suggestions.filter((s) => s.kind === 'bike');
    expect(bike.map((s) => s.title)).toEqual(['Charge the gear battery · Demo A', 'Charge the gear battery · Demo B', 'Measure the chain']);
    expect(bike.map((s) => !!s.sub.named)).toEqual([true, true, false]);
  });
});

// «Diese Woche aufräumen» (Noah 23.11.2026): a calendar copy of a trip stands once, a unit once, long names whole, a hint on too much time
describe('Diese Woche aufräumen', () => {
  const trip = { id: 'tr1', title: 'Lake day tour', startDate: '2026-10-21', days: 1 };
  it('a calendar date that only copies the trip («Tour: …») is left out; other dates stay', () => {
    const cal = calEntries([
      { id: 'c1', title: 'Tour: Lake day tour', day: '2026-10-21', src: 'google' },
      { id: 'c2', title: 'Lake day tour', day: '2026-10-21', src: 'google' },
      { id: 'c3', title: 'Dinner with friends', day: '2026-10-21', src: 'google' },
      { id: 'c4', title: 'Tour: Lake day tour', day: '2026-10-22', src: 'google' }, // another day: a real date
    ]);
    const w = buildWeek({ ...base, trips: [trip], cal });
    const titles = w.days[2].entries.map((e) => e.title);
    expect(titles).toContain('Dinner with friends');
    expect(titles.filter((x) => /Lake day tour/.test(x))).toHaveLength(1); // the trip itself
    expect(w.days[3].entries.some((e) => e.id === 'cal:c4')).toBe(true);
  });
  it('long calendar names stay whole (up to 200 characters)', () => {
    const long = 'x'.repeat(150);
    expect(calEntries([{ id: 'c1', title: long, day: '2026-10-21', src: 'google' }])[0].title).toBe(long);
    const w = googleWeek({ events: [{ id: 'main|e1', gid: 'e1', cal: 'main', title: long, allDay: false, day: '2026-10-21', start: '2026-10-21T07:30:00Z', end: '2026-10-21T08:00:00Z' }], tasks: [], prefs: { calendar: true } }, MON);
    expect(w.cal).toHaveLength(1);
    expect(w.cal[0].title).toBe(long);
  });
  it('the same unit twice on a day (same name, day and minutes) counts once in the hours', () => {
    const twice = [{ id: 's1', day: '2026-10-20', kind: 'bike', name: 'Intervals', mins: 60 }, { id: 's2', day: '2026-10-20', kind: 'bike', name: 'Intervals', mins: 60 }, { id: 's3', day: '2026-10-21', kind: 'bike', name: 'Intervals', mins: 60 }];
    expect(buildWeek({ ...base, sessions: twice }).sums.mins).toBe(120);
  });
  it('over the weekly plan: a hint with the hours too much and the longest open unit', () => {
    const sessions = [{ id: 's1', day: '2026-10-20', kind: 'bike', name: 'Short', mins: 60 }, { id: 's2', day: '2026-10-23', kind: 'bike', name: 'Long ride', mins: 240 }];
    const w = buildWeek({ ...base, sessions, goalHours: 3 });
    const h = w.hints.find((x) => x.key === 'over');
    expect(h).toMatchObject({ over: 120, goal: 180, title: 'Long ride', day: '2026-10-23', mins: 240 });
    expect(buildWeek({ ...base, sessions, goalHours: 5 }).hints.some((x) => x.key === 'over')).toBe(false); // within the plan (+30 min)
    expect(buildWeek({ ...base, sessions }).hints.some((x) => x.key === 'over')).toBe(false); // no plan, no hint
  });
});

describe('weekTitle («Woche beliebig blättern»)', () => {
  it('names this, next and last week, any other by its number', async () => {
    const { weekTitle } = await import('../src/lib/woche/words.js');
    expect(weekTitle(0, '2026-11-02')).toBe('This week');
    expect(weekTitle(1, '2026-11-09')).toBe('Next week');
    expect(weekTitle(-1, '2026-10-26')).toBe('Last week');
    expect(weekTitle(-2, '2026-10-19')).toBe('Week 43');
    expect(weekTitle(10, '2027-01-11')).toBe('Week 2');
  });
});

describe('the line «Last week» says «x of y planned sessions», never more done than planned', () => {
  it('9 done and 1 planned (Zahlen-Abgleich 13.12.2026, «9 von 1 Einheiten»): 1 of 1 planned, 8 more', () => {
    expect(lastWeekLine({ done: 9, units: 1, mins: 0, km: 0, todos: 0 })).toBe('Last week: 1 of 1 planned sessions + 8 more');
  });
  it('fewer done than planned: the plain share, nothing behind it', () => {
    expect(lastWeekLine({ done: 5, units: 11, mins: 446, km: 0, todos: 0 })).toBe('Last week: 5 of 11 planned sessions · 7 h 26');
  });
  it('no plan known: only what was done, no «of 0»', () => {
    expect(lastWeekLine({ done: 3, units: 0, mins: 0, km: 20, todos: 0 })).toBe('Last week: 3 sessions done · 20 km');
    expect(lastWeekLine({ done: 1, units: 0, mins: 0, km: 0, todos: 0 })).toBe('Last week: One session done');
  });
});
