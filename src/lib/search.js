/**
 * One search over everything (v0.19.6, start page answer 1a): gear, trips, templates, bikes and
 * notes. Every word has to be found somewhere in the row (English or German name, brand, model,
 * note). Pure function, easy to test.
 */
import { t, tn, num, nameOf, locale } from './i18n.svelte.js';
import { PAGE_ROWS, ACTIONS } from './nav/menu.js';
import { MORE_KIND, moreGroups } from './suche/mehr.js';
import { FEATURE, PULSE_CURVE, asksPulseCurve, featureHref } from './features.js';
import { mapPages, wegText } from './nav/seiten.js';
import { altWords, altList, neuList } from './nav/altenamen.js';
import { familyPages, familyFeatures } from './suche/vorlagenfamilie.js';
import { allTerms, hayOf } from './suche/verstehen.js';

const norm = (s) => String(s ?? '').toLowerCase();
/** The added words of a diary entry (eingabe/inputs.js inputWords, kept short here so search.js stays light). */
const diaryExtra = (e) => [...(e.inputs?.tags ?? []), ...(e.inputs?.files ?? []).map((f) => f?.name), ...(e.inputs?.voices ?? []).map((a) => a?.text)].filter(Boolean).join(' ');
/** v0.40.0 (design check): a trip's day as everywhere: "So., 19. Okt." (the year only when it is another one). */
export const tripDay = (iso, now = new Date()) => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso ?? '';
  const other = iso.slice(0, 4) !== String(now.getFullYear());
  return new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', ...(other ? { year: 'numeric' } : {}) });
};

/** Where each kind of result opens. */
export const KIND = {
  gear: { name: 'Gear', max: 6 },
  trip: { name: 'Trips', max: 4 },
  template: { name: 'Templates', max: 3 },
  bike: { name: 'Bikes', max: 4 },
  note: { name: 'Notes', max: 3 },
  diary: { name: 'Diary', max: 3 }, // «Eingaben überall» (Noah 26.10.2026 «5a aber b möglich»): only when the diary is open
  log: { name: 'Tour book', max: 3 }, // v0.42.0 (Noah 9): the old trips of the Excel and the logbook
  ...MORE_KIND, // Warteliste 1 V1: rides, places, learnings, bike care, training, tasks, settings
  page: { name: 'Pages', max: 4 },
  action: { name: 'Actions', max: 3 },
};

/**
 * v0.21.0: pages the search finds by a word, e.g. "favourites" opens all my favourite things.
 * v0.38.0 (Noah 13a): every page of "More" (nav/menu.js), and the things to do of "New".
 * v0.76.0: «More» is gone; the same pages, each under its place or «Ich».
 */
const PAGES = PAGE_ROWS;
/** «Auswerten › Fahrten»: the place and the tab from nav.js («Ein Ort pro Seite»); a row without an address keeps its hand-written place. */
const wayText = (href, group) => wegText(href, t, t(group));
/** How well a page row fits the search: 0 named exactly like it, 1 had this name before, 2 starts with it, 3 contains every word, 4 only mentioned. */
export function pageStep(r, q) {
  const words = norm(q).trim().split(/\s+/).filter(Boolean);
  const whole = fold(words.join(' '));
  const name = fold(r.title);
  if (name === whole) return 0;
  // the present name of a renamed page counts as its name too («Stand» for the row «Auswerten», «Diese Woche» for «Woche»)
  if (r.href && neuList(r.href).some((n) => fold(n) === whole)) return 0;
  if (r.href && altList(r.href).some((a) => fold(a) === whole)) return 1;
  if (name.startsWith(whole)) return 2;
  if (words.every((w) => name.includes(fold(w)))) return 3;
  return 4;
}

/**
 * «Seiten und Funktionen zuoberst» (Noah 29.12.2026): how well a NAME fits the search, for pages, functions and the functions under «Ich»:
 * 0 named exactly like it, 1 starts with it, 2 every word starts a word of the name («Ketten-Rotation» for «kette»), 3 the name contains every word,
 * 4 the name does not say it (the word is only in the text). The lower the step, the higher the row stands.
 */
export function nameStep(title, q) {
  const words = fold(q).trim().split(/\s+/).filter(Boolean);
  const name = fold(title);
  if (!words.length) return 4;
  const whole = words.join(' ');
  if (name === whole) return 0;
  if (name.startsWith(whole)) return 1;
  const parts = name.split(/[^a-z0-9]+/).filter(Boolean);
  if (words.every((w) => parts.some((x) => x.startsWith(w)))) return 2;
  if (words.every((w) => name.includes(w))) return 3;
  return 4;
}

/** The step of a page row on the scale of `nameStep`: its exact or old name first, then how well its name says the word (a word of the name counts before a name that merely contains it). */
export const pageRank = (r, q) => {
  const s = pageStep(r, q);
  return s <= 1 ? s : nameStep(r.title, q);
};

/** Among rows of the same step 1 to 3 the shorter name is the closer one («Touren» before «Touren nebeneinander»); sort callback for { r: { title }, s }. */
export const shorter = (a, b) => (a.s > 0 && a.s < 4 ? String(a.r?.title ?? a.f?.title ?? '').length - String(b.r?.title ?? b.f?.title ?? '').length : 0);

/**
 * «Name vor Aktion» (Noah «1a» 09.12.2026): the page that is named exactly like the search, or was before, stands in front of the actions
 * («Plan anpassen» opens the weekly plan, not «Help me plan»). groups: the result of searchAll; null when no page fits that well.
 */
export function exactPage(groups, q) {
  const rows = groups.filter((g) => g.kind === 'page').flatMap((g) => g.rows);
  // the present name (step 0) beats an old name (step 1), whatever the order of the rows
  const fit = rows.filter((r) => r.href && pageStep(r, q) <= 1);
  return fit.find((r) => pageStep(r, q) === 0) ?? fit[0] ?? null;
}

/**
 * «Der genaue Name gewinnt» (Navigationstest 12.12.2026, N-6): without an action in the way, only a page whose present name is the search (step 0)
 * stands in front of your own things, so «Material» opens the page and not a note that mentions it.
 */
export function exactPageNow(groups, q) {
  // the pages first, then the functions under «Ich» (kind setting: «Zuletzt gelöscht», «Verbindungen», «Dokumente»), N-7
  const rows = ['page', 'setting'].flatMap((k) => groups.filter((g) => g.kind === k).flatMap((g) => g.rows));
  return rows.find((r) => r.href && pageStep(r, q) === 0) ?? null;
}

/**
 * N-7: the function that is named exactly like the search («Zuletzt gelöscht») is the first function and Enter opens it, not another one that only shares a word.
 * feats: the rows of findFeatures ({ title, … }); the exact one is returned or null.
 */
export const exactFeature = (feats, q) => {
  const whole = fold(norm(q).trim().split(/\s+/).join(' '));
  return feats.find((f) => fold(f.title) === whole) ?? null;
};

/**
 * Results grouped by kind, best first: [{ kind, name, rows: [{ id, title, sub, href, tripId? }] }].
 * Empty groups are left out; fewer than 2 letters find nothing.
 */
export function searchAll(q, { items = [], trips = [], templates = [], bikes = [], notes = [], events = [], diary = [], more = null, full = null, terms = null } = {}) {
  const words = norm(q).trim().split(/\s+/).filter(Boolean);
  if (!words.length || norm(q).trim().length < 2) return [];
  const whole = fold(words.join(' '));
  // «Suche versteht Sätze» (Noah «1b» 19.12.2026): with `terms` (suche/verstehen.js termsOf) every term fits by one of its forms (stem, same word)
  const hit = terms?.length
    ? (...fields) => allTerms(hayOf(fields.map((f) => String(f ?? ''))), terms)
    : (...fields) => {
        const hay = fields.map(norm).join(' ');
        return words.every((w) => hay.includes(w));
      };
  // Rows whose name starts with the search come first.
  const rank = (title) => (norm(title).startsWith(words[0]) ? 0 : 1);
  const sort = (rows) => rows.sort((a, b) => rank(a.title) - rank(b.title) || a.title.localeCompare(b.title));
  // «Klügere Suche» (Noah 24.11.2026 «1-4a»): a hit in a NAME is strong, a hit only in running text (a note, a logbook text) is weak (`weak: true`);
  // strong rows come first in each kind, and only a strong hit may fold the gear away (suche/ordnung.js).
  const strongFirst = (rows) => rows.sort((a, b) => (a.weak ? 1 : 0) - (b.weak ? 1 : 0));
  const weakIf = (weak) => (weak ? { weak: true } : {});
  const noteHead = (text) => String(text ?? '').split('\n')[0].split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
  const groups = {
    gear: sort(
      items
        .filter((i) => i.ownership !== 'gone' && hit(i.name, i.nameDe, i.brand, i.model, i.note, i.favNote))
        .map((i) => ({ ...weakIf(!hit(i.name, i.nameDe, i.brand, i.model)), id: i.id, title: `${i.favorite ? '★ ' : ''}${nameOf(i)}`, sub: [i.brand, i.weightG != null ? '' : t('not weighed'), i.ownership === 'wishlist' || i.ownership === 'to-buy' ? t('wishlist') : ''].filter(Boolean).join(' · '), v: i.weightG != null ? `${num(i.weightG)} g` : '', href: `#/gear?q=${encodeURIComponent(nameOf(i))}&item=${encodeURIComponent(i.id)}` })),
    ),
    trip: trips
      .filter((tr) => hit(tr.title, tr.place?.name, tr.bike))
      .sort((a, b) => (b.startDate ?? '').localeCompare(a.startDate ?? ''))
      .map((tr) => ({ id: tr.id, title: tr.title, sub: [tr.startDate ? tripDay(tr.startDate) : null, tr.bike].filter(Boolean).join(' · '), href: '#/pack', tripId: tr.id })),
    template: sort(templates.filter((tp) => hit(tp.name)).map((tp) => ({ id: tp.id, title: tp.name, sub: tn(tp.entries?.length ?? 0, '{n} item', '{n} items'), href: '#/pack/templates' }))),
    bike: sort(bikes.filter((b) => hit(b.name, b.model, b.kind)).map((b) => ({ id: b.id, title: b.name, sub: b.km != null ? `${num(b.km)} km` : '', href: `#/bikes?bike=${encodeURIComponent(b.id)}` }))),
    note: notes
      .filter((n) => hit(n.text))
      .sort((a, b) => (b.at ?? '').localeCompare(a.at ?? ''))
      // Wohnort und Suche (Noah 30.11.2026 «5a»): a note has no name; its first three words say what it is about and count as one, so
      // «Kette am Rennvelo bald wechseln» is a strong hit for «Kette»; a word further on («Matte zu dünn, nachts kalt») stays weak.
      .map((n) => ({ ...weakIf(!hit(noteHead(n.text))), id: n.id, title: n.text.length > 60 ? `${n.text.slice(0, 57)}…` : n.text, sub: n.status === 'open' ? t('to sort') : t('sorted'), href: '#/inbox' })),
    // diary entries: title, text, tags, place and what was added (voice notes as text, file names)
    diary: diary
      .filter((e) => hit(e.title, e.text, (e.tags ?? []).join(' '), e.place?.name, diaryExtra(e)))
      .sort((a, b) => `${b.day} ${b.time ?? ''}`.localeCompare(`${a.day} ${a.time ?? ''}`))
      .map((e) => {
        const head = String(e.title ?? '').trim() || String(e.text ?? '').trim().split('\n')[0] || t('Untitled');
        return { ...weakIf(!hit(e.title, (e.tags ?? []).join(' '), e.place?.name)), id: e.id, title: head.length > 60 ? `${head.slice(0, 57)}…` : head, sub: tripDay(e.day), href: `#/tagebuch/${encodeURIComponent(e.id)}` };
      }),
    log: events
      .filter((e) => hit(e.name, e.note, e.date, e.dateText, e.result, e.learnings))
      .sort((a, b) => (b.sortDate ?? '').localeCompare(a.sortDate ?? ''))
      .map((e) => ({ ...weakIf(!hit(e.name)), id: e.id, title: e.name, sub: [e.date ?? e.dateText ?? '', e.source === 'excel' ? t('from Excel') : ''].filter(Boolean).join(' · '), href: '#/debrief/logbook' })),
    // the tables that load only once something is typed (suche/mehr.js); without them: nothing
    ...(more ? moreGroups(hit, more) : {}),
    page: PAGES.filter((p) => hit(p.words, p.title, t(p.title), altWords(p.href))).map((p) => ({
      id: p.id,
      title: t(p.title),
      // v0.32.0: each page says what it holds (was: the favourites count for every page).
      // v0.38.0: the others say where they are in the menu ("More › Plan"); v0.76.0: their place («Touren»).
      sub: p.id === 'blocks' ? t('Standard, with the night, to add') : p.id === 'templates' ? tn(templates.length, '{n} template', '{n} templates') : p.id === 'favorites' ? tn(items.filter((i) => i.favorite && i.ownership !== 'gone').length, '{n} item', '{n} items') : wayText(p.href, p.group),
      href: p.href ?? null,
      action: p.action ?? null,
    })),
    action: ACTIONS.filter((a) => hit(a.words, a.title, t(a.title))).map((a) => ({ id: a.id, title: t(a.title), sub: t('New'), href: a.href ?? null, action: a.action ?? null })),
  };
  // «Pulsverlauf einer Einheit auffindbar» (Noah 01.12.2026, Paket 2b): «Puls» leads to the activities, where every activity shows its curve
  if (asksPulseCurve(words)) groups.page.unshift({ id: `feat-${PULSE_CURVE}`, title: t(FEATURE[PULSE_CURVE].title), sub: wegText(featureHref(FEATURE[PULSE_CURVE]), t), href: featureHref(FEATURE[PULSE_CURVE]), action: null });
  // every place, tab and chip of the map of the app, where no hand-written row leads to the same address (Noah 23.11.2026 «ja»: the search finds pages)
  const have = new Set(groups.page.map((r) => r.href));
  for (const m of mapPages()) {
    if (have.has(m.href)) continue;
    const also = (m.also ?? []).map((l) => t(l));
    if (!hit(m.label.replace(/\|[a-z]+$/, ''), t(m.label), m.tabKey ?? '', altWords(m.href), also.join(' '))) continue;
    // another name of the same page, typed exactly («Stand» for the row «Auswerten»): the row shows that name, with the place under it (N-6)
    const taken = groups.page.some((r) => fold(r.title) === whole); // a page of that very name already stands there («Heute» is the start page)
    const named = taken ? null : also.find((a) => fold(a) === whole) ?? null;
    const title = named && fold(t(m.label)) !== whole ? named : t(m.label);
    groups.page.push({ id: m.id, title, sub: [t(m.place), m.tab ? t(m.tab) : ''].filter((x, i, a) => x && a.indexOf(x) === i && x !== title).join(' › '), href: m.href, action: null });
  }
  // «Das genaue Wort zuerst» (Noah «1a» 09.12.2026, Navigations-Test): among the pages the one that is NAMED like the search stands first, then the one
  // that had this name before, then names that start with it, then names that contain it; pages that only mention the word come last. Stable: the old order stays within a step.
  // «Seiten und Funktionen zuoberst» (Noah 29.12.2026): all five steps count, so «Meine Velos» («velo» in the name) stands before «Eigene Werte» (the word only in its text)
  const stepOf = (r) => (r.id === `feat-${PULSE_CURVE}` ? -1 : pageRank(r, q)); // the pulse curve keeps leading for «Puls»
  groups.page = groups.page.map((r, i) => ({ r, i, s: stepOf(r) })).sort((a, b) => a.s - b.s || shorter(a, b) || a.i - b.i).map((x) => x.r);
  // the same for the functions under «Ich» (kind setting): the name that says the word first, the rest in its old order
  if (groups.setting) groups.setting = groups.setting.map((r, i) => ({ r, i, s: nameStep(r.title, q) })).sort((a, b) => a.s - b.s || shorter(a, b) || a.i - b.i).map((x) => x.r);
  // «Packvorlagen auffindbar» Schritt 5 (Noah «Ja, so umsetzen» 19.12.2026): «Vorlage», «Set», «Baustein» lead with Vorlagen, Neue Vorlage, Bausteine, Automatik
  groups.page = familyPages(groups.page, q, t);
  if (groups.setting) groups.setting = familyFeatures(groups.setting, q, (r) => r.id);
  return Object.entries(groups)
    .filter(([, rows]) => rows.length)
    .map(([kind, rows]) => [kind, strongFirst(rows)])
    .map(([kind, rows]) => {
      // «Alle zeigen» (V4): the kind (or kinds) chosen in the buttons is not cut
      const cap = full === kind || (Array.isArray(full) && full.includes(kind)) ? rows.length : KIND[kind].max;
      return { kind, name: KIND[kind].name, rows: rows.slice(0, cap), more: Math.max(0, rows.length - cap) };
    });
}

/* ---------- v0.46.0 «Startseite neu» (Noah 14a): the search becomes "What do you want to do?" ----------
 * Besides the results it offers actions by keyword: "wiegen" → weigh, "tagestour factor" → a day ride
 * on the Factor, "kette geölt spark" → chain lubed on the Spark, "notiz Sattel knarzt" → a quick note.
 * The first word(s) name the action (German or English, umlauts as typed or as ae/oe/ue, the start of
 * a one-word action with 3 letters is enough: "wieg"); the rest is the bike (a word of its name) or the
 * note's text. Pure: Search.svelte carries out the command ({ kind, bikeId?, text? }).
 */

/** Lower case, umlauts as ae/oe/ue, ß as ss: "Geölt" and "geoelt" are the same. */
export const fold = (s) => norm(s).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');

/**
 * The commands. say: the phrases (one to four words); bike: 'none' | 'optional' | 'required'
 * (required: without a bike word one row per bike); text: the rest is free text (a note).
 */
export const COMMANDS = [
  { kind: 'weigh', say: ['wiegen', 'waegen', 'weigh', 'waage'], bike: 'none' },
  { kind: 'dayride', say: ['schnellstart', 'quick start', 'tagestour', 'day ride', 'dayride', 'ausfahrt'], bike: 'optional' },
  { kind: 'chain', say: ['kette geoelt', 'kette gewachst', 'kette geschmiert', 'kette oelen', 'kette', 'geoelt', 'gewachst', 'chain lubed', 'chain waxed', 'chain oiled', 'lubed', 'oiled', 'waxed'], bike: 'required' },
  { kind: 'sealant', say: ['dichtmilch', 'sealant'], bike: 'required' },
  { kind: 'wash', say: ['velo gewaschen', 'gewaschen', 'bike washed', 'washed'], bike: 'required' },
  { kind: 'km', say: ['km nachtragen', 'log km', 'kilometer'], bike: 'none' },
  { kind: 'note', say: ['notiz', 'note', 'zettel'], text: true },
  { kind: 'wear', say: ['was ziehe ich an', 'what do i wear', 'anziehen', 'outfit'], bike: 'none' },
  { kind: 'trip', say: ['tour planen', 'neue tour', 'plan a trip', 'new trip', 'new tour', 'tour'], bike: 'none' },
  // FE17 «Suche kann handeln» (Noah 13.10.2026 23:56): go somewhere from the search (more: true)
  { kind: 'backup', say: ['daten und backup', 'datensicherung', 'sicherung', 'backup'], bike: 'none', more: true },
  { kind: 'settings', say: ['einstellungen', 'settings', 'darstellung', 'bedienung', 'appearance'], bike: 'none', more: true },
  // «Fragen» (Plan 4a, Noah 08.11.2026): the search leads to the six questions about your data
  { kind: 'fragen', say: ['frag deine daten', 'fragen an meine daten', 'fragen an die daten', 'ask my data', 'fragen', 'questions', 'werde ich schneller', 'schlafe ich kuerzer', 'ruhepuls ueblich'], bike: 'none', more: true },
  { kind: 'quicknote', say: ['schnelle notiz', 'quick note', 'schnellnotiz'], bike: 'none', more: true },
  // «Gut zu wissen» (Noah 28.10.2026 «b»): the tip line on top of the pages off or on again, with Undo
  { kind: 'tipsoff', say: ['gut zu wissen ausblenden', 'gut zu wissen aus', 'tipps ausblenden', 'tipps aus', 'gut zu wissen', 'hide good to know', 'hide tips', 'tips off', 'good to know'], bike: 'none' },
  { kind: 'tipson', say: ['gut zu wissen einblenden', 'gut zu wissen an', 'tipps einblenden', 'tipps an', 'gut zu wissen', 'show good to know', 'show tips', 'tips on', 'good to know'], bike: 'none' },
];
/** FE17: where the go-to commands lead (Search.svelte opens the address). */
export const COMMAND_HREF = { backup: '#/me/data', settings: '#/me/look', fragen: '#/auswerten/fragen' };

/** Do the words say the phrase? Each word in full; a one-word phrase may be said by its start (3+ letters). */
function says(words, phrase) {
  const p = phrase.split(' ');
  if (words.length < p.length) return false;
  if (p.length === 1) return words[0] === p[0] || (words.length === 1 && words[0].length >= 3 && p[0].startsWith(words[0]));
  return p.every((w, i) => words[i] === w);
}

/** The bikes the words name: every word starts a word of the bike's name or model (3+ letters). */
function bikesNamed(words, bikes) {
  if (!words.length) return [];
  return bikes.filter((b) => {
    const name = fold(`${b.name ?? ''} ${b.model ?? ''}`).split(/[\s-]+/);
    return words.every((w) => w.length >= 3 && name.some((n) => n.startsWith(w)));
  });
}

const CMD_TITLE = {
  weigh: () => t('Start weighing'),
  dayride: (b) => (b ? t('Quick start with the {bike}', { bike: b.name }) : t('Quick start')),
  chain: (b) => t('{bike}: chain lubed', { bike: b.name }),
  sealant: (b) => t('{bike}: sealant topped up', { bike: b.name }),
  wash: (b) => t('{bike}: washed|command', { bike: b.name }),
  km: () => t('Log km'),
  note: (b, text) => (text ? t('Note: "{text}"', { text }) : t('Write a note')),
  wear: () => t('What do I wear today?'),
  trip: () => t('Plan a trip'),
  backup: () => t('Data and backup'),
  settings: () => t('Settings: appearance and handling'),
  quicknote: () => t('Write a note'),
  fragen: () => t('Ask your data'),
  tipsoff: () => t('Hide «Good to know» on all pages'),
  tipson: () => t('Show «Good to know» on the pages again'),
  bike: (b) => t('Open the {bike}', { bike: b.name }),
};
const SAVED = 'Saved with today’s date, with Undo';
const CMD_SUB = { chain: SAVED, sealant: SAVED, wash: SAVED, note: 'Into the Inbox', quicknote: 'Into the Inbox', dayride: 'today, 2.5 h, the bike ridden last', backup: 'Me|place', settings: 'Me|place', fragen: 'Six questions with an answer in one sentence', bike: 'Bikes|place', tipsoff: 'The tip line under the page title, with Undo', tipson: 'One tip a day under the page title' };

/**
 * The commands a search says: [{ id, kind, title, sub, cmd: { kind, bikeId?, text? } }], at most 4.
 * bikes: the bikes as shown (sorted). Nothing for fewer than 3 letters. more: false leaves out the
 * go-to commands of FE17 (backup, settings, quick note, a bike by its name; Ich › Darstellung › Bedienung).
 */
export function commandActions(q, { bikes = [], more = true } = {}) {
  const raw = String(q ?? '').trim();
  const words = fold(raw).split(/\s+/).filter(Boolean);
  if (raw.length < 3 || !words.length) return [];
  const out = [];
  for (const c of COMMANDS) {
    if (c.more && !more) continue;
    // the longest phrase first ("kette geoelt" before "geoelt")
    const phrase = [...c.say].sort((a, b) => b.split(' ').length - a.split(' ').length).find((p) => says(words, p));
    if (!phrase) continue;
    const n = phrase.split(' ').length;
    const rest = words.slice(n);
    const sub = CMD_SUB[c.kind] ? t(CMD_SUB[c.kind]) : '';
    if (c.text) {
      const text = raw.split(/\s+/).slice(n).join(' ');
      out.push({ id: `cmd-${c.kind}`, kind: c.kind, title: CMD_TITLE[c.kind](null, text), sub, cmd: { kind: c.kind, text } });
      continue;
    }
    if (c.bike === 'none') {
      if (rest.length) continue; // "wiegen jacke" is a search, not the command
      out.push({ id: `cmd-${c.kind}`, kind: c.kind, title: CMD_TITLE[c.kind](), sub, cmd: { kind: c.kind } });
      continue;
    }
    const named = bikesNamed(rest, bikes);
    if (rest.length && !named.length) continue; // "tagestour xyz": no bike of that name
    const list = named.length ? named : c.bike === 'required' ? bikes : [null];
    for (const b of list.slice(0, 4)) out.push({ id: `cmd-${c.kind}-${b?.id ?? 'any'}`, kind: c.kind, title: CMD_TITLE[c.kind](b), sub, cmd: { kind: c.kind, ...(b ? { bikeId: b.id } : {}) } });
  }
  // FE17: a bike's name alone («spark») opens that bike's page
  if (more && !out.length) for (const b of bikesNamed(words, bikes).slice(0, 2)) out.push({ id: `cmd-bike-${b.id}`, kind: 'bike', title: CMD_TITLE.bike(b), sub: t(CMD_SUB.bike), cmd: { kind: 'bike', bikeId: b.id } });
  return out.slice(0, 4);
}
