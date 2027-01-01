/**
 * Erinnerungen aufs Handy (Web-Push): the browser side. The phone signs up once (Chrome asks
 * «Benachrichtigungen erlauben?»), gets a random code (only on this device, never in a backup) and
 * sends the server its next reminders: when the switches change, when the app opens and when it goes
 * to the background (schedule.js builds the list). The server (api/push.js) sends them at their time;
 * cron-job.org wakes it every 2 minutes (Noah «2b» 18.10.2026 every minute; «2b» 04.12.2026 every 2 minutes, Upstash limit). public/push-sw.js shows them.
 */
import { db } from '../db.js';
import { localDay } from '../localday.js';
import { LAST_BACKUP } from '../backup.js';
import { buildList, pushOf, anyOn, PUSH_KEY } from './schedule.js';
import { BUDGET_KEY, CALM_KEY, applyBudget, applyCalm } from '../ruhig/weniger.js';
import { INSPECT_RAIN } from '../inspect/inspect.js';
import { PREFS_KEY as GRIFF_PREFS } from '../griff.js';
import { loadHfvLimit } from '../home/hfv-data.js';
import { loadBestRows } from '../auswerten/bestwert-data.js';
import { homeForecast } from '../home-weather.js';
import { outdoorActs } from '../outdoorquelle.js';
import { REMIND_KEY, EVENING_IDS, MORNING_IDS, MIDDAY_IDS } from '../abfragen/erinnerung.js';
import { fetchForecast } from '../weather.js';
import { savedDay } from './abend.js';
import { WEIGHT_KEY, entriesOf } from '../weight.js';
import { addDays, normAct } from '../flow.js';
import { rhythmPlan, RHYTHM_WEEKS } from './rhythmus.js';

export const PUSH_URL = 'https://packgen-three.vercel.app/api/push';
const TOKEN_KEY = 'push.token';
const SENT_KEY = 'push.sent';
const RESEND_MS = 6 * 3600 * 1000;

const ls = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      if (v == null) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    } catch {
      /* private window: nothing kept */
    }
  },
};

/** Can this browser get push messages at all? (Chrome on Android: yes; a PWA on iOS only once installed.) */
export const supported = (w = globalThis) => !!(w.navigator?.serviceWorker && w.PushManager && w.Notification);
export const permission = (w = globalThis) => w.Notification?.permission ?? 'default';
export const signedUp = () => !!ls.get(TOKEN_KEY);

function newToken() {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const keyBytes = (b64u) => {
  const s = atob(b64u.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

async function post(body, doFetch = fetch) {
  const res = await doFetch(PUSH_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(out.message || 'push'), { code: out.code || 'server' });
  return out;
}

/**
 * «Der Abend davor»: a fresh forecast day for a tour that starts tomorrow (the saved one is often days old), so the message can say «rain from 14:00».
 * Only when «The evening before» is on, the phone is online and the saved forecast is older than 3 hours; 3 seconds at most; nothing is stored.
 * → { [tripId]: forecast day } (a tour without a place or without an answer is left out)
 */
export async function abendForecasts(trips, { push, homePlace }, now = new Date()) {
  if (!push?.on || !push?.kinds?.eve || globalThis.navigator?.onLine === false) return {};
  const tomorrow = localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12));
  const out = {};
  await Promise.all(
    trips
      .filter((tr) => tr.status === 'planned' && !tr.skipped && tr.startDate === tomorrow)
      .map(async (tr) => {
        const place = tr.route?.start ?? (Number.isFinite(tr.place?.lat) ? tr.place : null) ?? homePlace;
        if (!place || !Number.isFinite(place.lat) || !Number.isFinite(place.lon)) return;
        const saved = Date.parse(tr.forecast?.fetchedAt ?? '');
        if (savedDay(tr, now) && now.getTime() - saved < 3 * 36e5) return; // fresh enough: schedule.js takes the saved one
        const late = new Promise((ok) => setTimeout(() => ok(null), 3000));
        const f = await Promise.race([fetchForecast({ name: '', lat: place.lat, lon: place.lon }).catch(() => null), late]);
        const day = f?.days?.find((d) => d.date === tr.startDate);
        if (day) out[tr.id] = day;
      }),
  );
  return out;
}

/** «Rhythmus-Erinnerung»: the usual activities of the next days from the ticks of the last 8 weeks. */
async function rhythmData(from) {
  const [acts, log] = await Promise.all([db.flowActs.toArray(), db.flowLog.where('day').aboveOrEqual(addDays(from, -7 * RHYTHM_WEEKS)).toArray()]);
  return rhythmPlan({ acts: acts.map(normAct), log, today: from });
}

/** The data schedule.js needs, read from this device. */
export async function readData() {
  const [trips, repairs, bikes, settings, meta, items, visits, kmBook, notes] = await Promise.all([db.trips.toArray(), db.maintenance.toArray(), db.bikes.toArray(), db.settings.bulkGet([PUSH_KEY, 'ownValues', 'merken', 'homePlace', 'air', 'lends', 'eatRemind', 'outdoor', 'challengeask', 'tagesziele', 'rennatlas', BUDGET_KEY, CALM_KEY, REMIND_KEY, 'qmorningRemind', 'meditationRemind', 'weekplanRemind', 'week.planned', 'weighRemind', WEIGHT_KEY, 'qmiddayRemind', 'medpulsRemind', 'tourfrageRemind', 'rhythmRemind']), db.table('meta').get(LAST_BACKUP), db.items.toArray(), db.visits.toArray(), db.kmBook.toArray(), db.notes.filter((n) => !!n.remind?.at && !n.remind.done).toArray()]);
  // Paket VG 1128: the rain of the ride cells (inspect/rain.js) and the switch
  // Idee A1: the appointments of the next days (Google, kept on this device) for the morning message
  const from = localDay();
  const [rain, griff, events] = await Promise.all([db.meta.get(INSPECT_RAIN), db.settings.get(GRIFF_PREFS), Promise.resolve().then(() => db.gEvents.where('day').aboveOrEqual(from).limit(400).toArray()).catch(() => [])]);
  const [push, ownValues, merken, homePlace, air, lends, eatRemind, outdoor, challengeask, tagesziele, rennatlas, budget, calm, momentRemind, qmorningRemind, meditationRemind, weekplanRemind, weekPlanned, weighRemind, weightRec, qmiddayRemind, medpulsRemind, tourfrageRemind, rhythmRemind] = settings.map((r) => r?.value ?? null);
  // «Draussen» PR 2: today's activities (the daily reminder is left out once the day is reached)
  const todayActs = outdoor ? await outdoorActs(db, from, from).catch(() => []) : [];
  // «Draussen» (Noah 03.12.2026 «1-5a»): the home forecast (saved copy) gives the reminder its dry window
  const outdoorFc = outdoor && push?.kinds?.outdoor ? await homeForecast(db).catch(() => null) : null;
  // «Challenges» (Belongs to: Meditation): today's meditation minutes, so a day the sessions reached sends no reminder
  const medToday = Array.isArray(tagesziele) && tagesziele.some((c) => c?.link === 'meditation') ? await db.flowLog.where('actId').equals('meditation').and((l) => l.day === from).toArray().catch(() => []) : [];
  // «Wi gaht's»-Frage (Teil D): an evening question answered today sends no message today
  const momentDone = push?.on && push?.kinds?.moment ? await db.abAnswers.where('day').equals(from).filter((a) => EVENING_IDS.includes(a.qid)).count().catch(() => 0) : 0;
  // «HFV in den Vordergrund»: the one limit of the morning message (not a value of a day)
  const hfvLimit = await loadHfvLimit(db, from).catch(() => null);
  // «Neue Bestwerte» (Noah 13.12.2026): the two values per day, only when the switch is on (the whole history, for the numbers a night must beat)
  const bestRows = push?.on && push?.kinds?.best !== false ? await loadBestRows(db).catch(() => []) : [];
  // «Täglich» (Noah 13.12.2026 «4a»): the morning message is left out on a day a morning question is answered already
  const qmorningDone = push?.on && push?.kinds?.qmorning ? await db.abAnswers.where('day').equals(from).filter((a) => MORNING_IDS.includes(a.qid)).count().catch(() => 0) : 0;
  // «Mittagsrunde» (Noah «1a» 20.12.2026): the 13:00 message is left out on a day a midday question was answered at noon or later
  const qmiddayDone = push?.on && push?.kinds?.qmidday ? await db.abAnswers.where('day').equals(from).filter((a) => MIDDAY_IDS.includes(a.qid) && String(a.at ?? '').slice(11, 13) >= '11').count().catch(() => 0) : 0;
  // Meditation reminder (Noah 13.12.2026): not on a day with a session of the meditation
  const meditationDone = push?.on && push?.kinds?.meditation ? await db.flowLog.where('actId').equals('meditation').and((l) => l.day === from).count().catch(() => 0) : 0;
  // «Sonntag wiegen» (Noah «1-5a» 19.12.2026, Frage 4a): the newest weight day, your own entry or the watch's (last 8 days), so a week already weighed gets no message
  const watchKg = push?.on && push?.kinds?.weigh ? await db.healthDays.where('date').aboveOrEqual(addDays(from, -8)).filter((h) => Number.isFinite(h?.weightKg) || Number.isFinite(h?.fitKg)).toArray().catch(() => []) : [];
  const lastWeigh = [...entriesOf(weightRec).map((e) => e.day), ...watchKg.map((h) => h.date)].sort().at(-1) ?? null;
  // «Meditation merkt, wann Ruhe guttut» (Noah «5b»): the calm days known now, for the sentence of the meditation reminder (loaded only when it is on)
  const ruheDays = push?.on && push?.kinds?.meditation ? await import('../ruhe/push.js').then((m) => m.ruheDaysAhead(db, from)).catch(() => []) : [];
  // «Rhythmus-Erinnerung» (Noah «alles umsetzen» 01.01.2027): the usual activity of the next days, worked out here from the ticks of the last 8 weeks (push/rhythmus.js)
  const { days: rhythm, doneToday: rhythmDone } = push?.on && push?.kinds?.rhythm ? await rhythmData(from).catch(() => ({ days: {}, doneToday: false })) : { days: {}, doneToday: false };
  // Paket H: supplies (items with a best-before date) and lent things (settings 'lends')
  const abendForecast = await abendForecasts(trips, { push, homePlace }).catch(() => ({}));
  // «Meditations-Puls» (Noah 21.12.2026 «4b»): the mornings after a meditation of today or yesterday whose pulse is not kept yet (and the page that opens), only for someone whose watch hands over data
  const { pulsDays, pulsLinks, pulsRecords } = push?.on && push?.kinds?.medpuls !== false ? await import('../flow/medpuls.js').then((m) => m.pulsDaysAhead(db, from)).catch(() => ({ pulsDays: [], pulsLinks: {}, pulsRecords: {} })) : { pulsDays: [], pulsLinks: {}, pulsRecords: {} };
  return { pulsDays, pulsLinks, pulsRecords, abendForecast, gearItems: items, hfvLimit, bestRows, trips, repairs, bikes, notes, events: events ?? [], visits, kmBook, rain: rain ?? null, griff: griff?.value ?? null, items: items.filter((i) => i.expires), lends: Array.isArray(lends) ? lends : [], todayActs, outdoorFc, medToday, momentDone: momentDone > 0, rhythm, rhythmDone, qmorningDone: qmorningDone > 0, qmiddayDone: qmiddayDone > 0, meditationDone: meditationDone > 0, ruheDays, weekPlanned: typeof weekPlanned === 'string' ? weekPlanned : null, lastWeigh, settings: { push, ownValues, merken, homePlace, air, eatRemind, outdoor, challengeask, tagesziele, rennatlas, budget, calm, momentRemind, qmorningRemind, meditationRemind, weekplanRemind, weighRemind, qmiddayRemind, medpulsRemind, tourfrageRemind, rhythmRemind }, lastBackup: meta?.at ?? null, now: new Date() };
}

/** The subscription of this phone (made when missing). Throws { code } when it cannot. */
async function subscription() {
  if (!supported()) throw Object.assign(new Error('unsupported'), { code: 'unsupported' });
  // the server first: when it is not set up, nothing is asked of Chrome
  const res = await fetch(`${PUSH_URL}?a=key`).catch(() => null);
  if (!res) throw Object.assign(new Error('offline'), { code: 'offline' });
  const info = await res.json().catch(() => ({}));
  if (!info.ready || !info.publicKey) throw Object.assign(new Error('not set up'), { code: 'not_set_up' });
  if ((await Notification.requestPermission()) !== 'granted') throw Object.assign(new Error('denied'), { code: 'denied' });
  // the service worker (it is there once the app was opened online; a few seconds at most)
  const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((ok) => setTimeout(() => ok(null), 8000))]);
  if (!reg?.pushManager) throw Object.assign(new Error('no worker'), { code: 'unsupported' });
  const old = await reg.pushManager.getSubscription();
  if (old) return old;
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(info.publicKey) });
}

/** Send the list now (after a switch, or forced). → { items, weather } from the server */
export async function syncNow({ force = false } = {}) {
  const data = await readData();
  const p = pushOf(data.settings.push);
  let token = ls.get(TOKEN_KEY);
  if (!p.on) {
    if (token) await off();
    return null;
  }
  const sub = await subscription();
  token ??= newToken();
  // Paket C «Erinnerungs-Budget»: at most n a day in your order; safety warnings always go
  const full = buildList(data);
  const list = { ...full, items: applyCalm(applyBudget(full.items, data.settings.budget).items, data.settings.calm, Date.now()).map(({ held, ...it }) => it) };
  const sig = JSON.stringify([sub.endpoint, list]);
  const last = JSON.parse(ls.get(SENT_KEY) ?? 'null');
  if (!force && last?.sig === sig && Date.now() - last.at < RESEND_MS) return null;
  const out = await post({ a: 'save', token, sub: sub.toJSON(), ...list });
  ls.set(TOKEN_KEY, token);
  ls.set(SENT_KEY, JSON.stringify({ sig, at: Date.now() }));
  return out;
}

/** The main switch off: the server forgets this phone, the browser stops listening. */
export async function off() {
  const token = ls.get(TOKEN_KEY);
  ls.set(TOKEN_KEY, null);
  ls.set(SENT_KEY, null);
  if (token) await post({ a: 'off', token }).catch(() => {});
  const reg = await navigator.serviceWorker?.getRegistration?.();
  await (await reg?.pushManager?.getSubscription())?.unsubscribe().catch(() => {});
}

/** «Test senden»: one message right now. */
export async function testNow(title, body) {
  const token = ls.get(TOKEN_KEY);
  if (!token) throw Object.assign(new Error('not signed up'), { code: 'unknown_phone' });
  return post({ a: 'test', token, title, body });
}

/*
 * Einzelidee 34 «Erledigt auf allen Geräten» (996 Ideen, Noah 25.10.2026): a reminder ticked off on one
 * device goes away on the other one too. The sync brings the tick; then this phone sends its new list to
 * the server (so the message no longer comes) and closes a message of it that is still shown.
 */
/** The shown messages to close: own reminders (own:<id>:…) and note reminders (note:<id>:…) that are done or gone. */
export function doneTags(tags, { merken = [], notes = [] } = {}) {
  const openOwn = new Set((Array.isArray(merken) ? merken : []).filter((x) => x && !x.doneAt && !x.off).map((x) => String(x.id)));
  const openNote = new Set((notes ?? []).filter((n) => n?.remind?.at && !n.remind.done).map((n) => String(n.id)));
  return (tags ?? []).filter((tag) => {
    const m = /^(own|note):([^:]+):/.exec(String(tag ?? ''));
    if (!m) return false;
    return m[1] === 'own' ? !openOwn.has(m[2]) : !openNote.has(m[2]);
  });
}
/** Close the shown messages of reminders done elsewhere. */
export async function closeDone(data = null) {
  const reg = await navigator.serviceWorker?.getRegistration?.();
  const shown = (await reg?.getNotifications?.()) ?? [];
  if (!shown.length) return 0;
  const d = data ?? (await readData());
  const gone = new Set(doneTags(shown.map((n) => n.tag), { merken: d.settings.merken ?? [], notes: d.notes }));
  for (const n of shown) if (gone.has(n.tag)) n.close();
  return gone.size;
}
/** After a sync round brought changes: send the new list and close what is done (only where push is on). */
export async function afterSync() {
  if (!supported() || !signedUp()) return;
  try {
    const r = await db.settings.get(PUSH_KEY);
    if (!anyOn(pushOf(r?.value))) return;
    await syncNow();
    await closeDone();
  } catch {
    /* the next opening of the app tries again */
  }
}

/** In the background: when the app opens and when it goes to the background, if push is on here. */
export function startPushSync() {
  if (!supported() || !signedUp()) return () => {};
  const run = () => db.settings.get(PUSH_KEY).then((r) => anyOn(pushOf(r?.value)) && syncNow().then(() => closeDone())).catch(() => {});
  const hidden = () => document.visibilityState === 'hidden' && run();
  run();
  document.addEventListener('visibilitychange', hidden);
  return () => document.removeEventListener('visibilitychange', hidden);
}

/**
 * Paket B (anleitung.md Teil 7): «Adresse für cron-job.org kopieren». The server makes the tick code
 * itself and gives the address only to a device of this server: the key from the Strava login
 * (localStorage, the same name as strava/client.svelte.js KEY_LS).
 * Throws { code }: 'no_owner' (no key on this device), 'unauthorized', 'offline', 'server'.
 */
export const STRAVA_KEY_LS = 'pg.strava.key';
export async function ownerKey() {
  return ls.get(STRAVA_KEY_LS) || null;
}
export async function cronUrl(doFetch = (...a) => fetch(...a)) {
  const key = await ownerKey();
  if (!key) throw Object.assign(new Error('no owner'), { code: 'no_owner' });
  const res = await doFetch(`${PUSH_URL}?a=cron`, { headers: { Authorization: `Bearer ${key}` } }).catch(() => null);
  if (!res) throw Object.assign(new Error('offline'), { code: 'offline' });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || typeof out.url !== 'string') throw Object.assign(new Error('cron'), { code: out.code || 'server' });
  return out.url;
}
