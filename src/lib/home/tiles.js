/**
 * v0.94.0 «Kachel-Wand» (Noah 11.10.2026, Trello nLi5yNmS «1-5 a», mockups #startseite-kacheln A–D):
 * Today is a wall of small tiles. Every tile can go on the wall, in one of its sizes, anywhere; the
 * wall starts with a ready selection (mockup A) and «Reset» brings it back.
 *
 * Sizes (Noah 1a): s small (1 × 1, one button), w wide (2 × 1, a short list), l large (a list or a
 * week), long (a whole row: the trip, the bikes, the 12 months). A computer has 8 columns, a phone 4.
 * The wall is the settings record «homeWall» = { v: 1, tiles: [{ id, size }] } and goes into every
 * backup (idea 8: the wall travels along). Without it the ready wall shows; the old «homeLayout»
 * (sections switched off) is honoured once, when there is no wall yet.
 * Pure functions, tested in tests/tiles.test.js.
 */
import { FUNCTIONS } from './fnlist.js';
import { NEWS_INDEX_ALL, compareVersions } from '../whatsnew.js';

export const WALL_KEY = 'homeWall';
export const SIZES = ['s', 'w', 'l', 'long'];
export const SIZE_NAME = { s: 'Small|tile', w: 'Wide|tile', l: 'Large|tile', long: 'Whole row|tile' };

/** The areas of the catalog (mockup C), in their order. */
export const AREAS = [
  { key: 'today', name: 'Today|place' },
  { key: 'trips', name: 'Trips|place' },
  { key: 'gear', name: 'Gear|place' },
  { key: 'bikes', name: 'Bikes|place' },
  { key: 'flow', name: 'Active|place' },
  { key: 'app', name: 'The app' },
];

// where each of the 16 functions belongs in the catalog
const FN_AREA = { dayride: 'trips', trip: 'trips', wear: 'today', weigh: 'gear', care: 'bikes', ride: 'bikes', gear: 'gear', wardrobe: 'gear', templates: 'trips', wish: 'gear', review: 'trips', note: 'today', km: 'bikes', blocks: 'gear', favorites: 'gear', debriefs: 'trips' };

/**
 * Every tile. label: English key for t(); icon: a key of the icon map in Wall.svelte; sizes: the
 * sizes it can take (the first is not special, `size` is the one it starts with); since: the version
 * that brought it (idea 1: a «New» dot for two weeks); fn: one of the 16 functions (a small button).
 */
export const TILES = [
  // «Heute neu» A (Noah 20.10.2026 «1A»): the trip card can stand beside «Up now» (large = half a row on a computer)
  { id: 'trip', area: 'trips', label: 'Next trip', icon: 'bag', sizes: ['l', 'long'], size: 'l', pitch: 'Your next trip with its step and the countdown.' },
  // «Heute neu» A: «Important today» becomes «Up now»: the round, meditation, the idea for today and what is due
  { id: 'important', area: 'today', label: 'Up now', icon: 'alert', sizes: ['w', 'l', 'long'], size: 'l', pitch: 'What is up now: the morning check, meditation, an idea for today, a bike job, the backup.' },
  // «Heute neu» A (Noah «3a»): one calm card in place of Im Flow + Balance, the body, Aktiv and «Your values»
  // «Heute neu» N2 (Noah 20.10.2026 15:49 «5a»): on top the body of today with the check, then the Aktiv tiles
  { id: 'body', area: 'flow', label: 'Your body today', icon: 'flow', sizes: ['l', 'long'], size: 'l', since: '0.169.0', pitch: 'Resting pulse, sleep, sleep score and active zone minutes next to yesterday, with the morning or evening check.' },
  // Noah 21.10.2026 06:49 «Körperwerte und countdown ok»: the Fitbit values of today, each into its tab of Körperwerte
  { id: 'vitals', area: 'flow', label: 'Body values', icon: 'heart', sizes: ['long'], size: 'long', pitch: 'Resting pulse, HRV, sleep, steps, active zone minutes and calories of today; a tap opens its chart.' },
  // «Heute-Check» (Noah 30.10.2026 «1-5a», thread «Tagescheck optimieren»): the questionnaire is one tap away, also when answered
  { id: 'heutecheck', area: 'flow', label: "Today's check", icon: 'list', sizes: ['w', 'l'], size: 'w', pitch: 'The questionnaire of today, also when you have answered it, and the analyses of your answers one tap away.' },
  // «VO2max auf Heute» (Noah 28.10.2026 «2 a und b»): the last VO2max from Fitbit or Apple Health; away while there is none
  // «Meine Tour» (Plan 2a, Noah 08.11.2026 «2 a»): the planned tour in four phases with one next step; away while no tour is planned. It replaces the line «Event preparation» of «Up now»
  { id: 'meinetour', area: 'trips', label: 'My tour', icon: 'route', sizes: ['long'], size: 'long', pitch: 'Your planned tour in four phases (planning, preparing, on the way, afterwards) with the next step and a link to the whole path.' },
  // «Heute als Begleiter» PR 4 (Noah 28.10.2026 «1a 2a 3a»): the moment you are in, with one next step
  { id: 'moment', area: 'today', label: 'Your moment', icon: 'route', sizes: ['long'], size: 'long', pitch: 'The moment you are in (packing, on the way, back home …), the five steps of a trip and one next step.' },
  // «Heute als Begleiter» PR 5 (Noah 28.10.2026 «1a 2a 3a»): one function a day that fits the moment and that you never opened
  { id: 'discover', area: 'today', label: 'Discover|tile', icon: 'sparkles', sizes: ['long'], size: 'long', pitch: 'One function a day that fits your moment and that you never opened; Later or Not for me.' },
  // «Spruch zum Einstieg» PR 1 (Noah 07.11.2026 «Bau spruch pr1»): one sentence from your numbers, right under the moment card
  { id: 'spruch', area: 'today', label: 'Saying|tile', icon: 'quote', sizes: ['w', 'l', 'long'], size: 'long', pitch: 'One short sentence in Bernese German from your own numbers: weather, zone minutes, sleep and resting pulse, your next trip.' },
  // «Traum der Woche» (Noah 07.11.2026 «1a»): one dream that fits now; the tile stays away while none does
  { id: 'wochentraum', area: 'today', label: 'Dream of the week', icon: 'sparkles', sizes: ['long'], size: 'long', pitch: 'One dream that fits right now, with a countdown and the weather for its days.' },
  { id: 'vo2max', area: 'flow', label: 'VO2max', icon: 'heart', sizes: ['w', 'l'], size: 'w', pitch: 'Your last VO2max from Fitbit or Apple Health and the change over four weeks; a tap opens its course.' },
  // P6 «Heute ergänzen» SN2l (Noah 21.10.2026 «2b»): the weight once a week, only while no weight for 7 days
  { id: 'weighin', area: 'flow', label: 'Weight this week?', icon: 'scale', sizes: ['long'], size: 'long', pitch: 'Asks for your weight once a week; the same weight as under Me › Weight.' },
  // «Heute abhaken» (Noah 23.11.2026 «2a»): the most used function stands FIRST on Heute, in the first area
  { id: 'haken', area: 'today', label: 'Tick off today', icon: 'flame', sizes: ['long'], size: 'long', pitch: 'All your things of today as fields: one tap ticks, with Undo; «All» opens the whole page.' },
  { id: 'acts', area: 'flow', label: 'Active today', icon: 'flame', sizes: ['l', 'long'], size: 'l', since: '0.169.0', pitch: 'Your activities to tick off in one tap; meditation opens its start.' },
  { id: 'du', area: 'flow', label: 'You today', icon: 'flow', sizes: ['l', 'long'], size: 'l', since: '0.165.0', pitch: 'Your balance of 7 days, sleep, resting pulse and km, only to look at.' },
  { id: 'flow', area: 'flow', label: 'Still open today', icon: 'flow', sizes: ['l', 'long'], size: 'l', pitch: 'Tick off today, your rings and the daily check.' },
  { id: 'series', area: 'flow', label: 'Series and milestones', icon: 'flame', sizes: ['w', 'l'], size: 'w', since: '0.94.0', pitch: 'Weeks in a row with anything: a ride, a trip, meditation, yoga …' },
  // v0.110.0 Design-Refresh P10 (I11e): also a whole row, as it sits on top for 14 days after an update
  { id: 'news', area: 'app', label: 'New in the app', icon: 'sparkles', sizes: ['s', 'w', 'long'], size: 'w', since: '0.94.0', pitch: 'What the last update brought, with «Try it».' },
  // 0.155.0 HN4 (Noah 14.10.2026 «1a»): as a whole row it is the small meditation card on top (MedCard.svelte)
  { id: 'meditation', area: 'flow', label: 'Meditation', icon: 'lotus', sizes: ['s', 'w', 'long'], size: 's', since: '0.94.0', pitch: 'Start a meditation like last time, in one tap.' },
  { id: 'play', area: 'app', label: 'Playground', icon: 'flask', sizes: ['s', 'w'], size: 's', since: '0.88.0', pitch: 'Try everything with made-up data; afterwards all is as before.' },
  ...FUNCTIONS.map((f) => ({ id: `fn:${f.id}`, fn: f.id, area: FN_AREA[f.id] ?? 'app', label: f.label, icon: f.icon, sizes: ['s', 'w'], size: 's', pitch: f.pitch })),
  // «Schnell öffnen» (Noah 01.11.2026 «1a 2a 3b 4a 5a»): your Quick Links pins as one tile, changeable right on Heute
  { id: 'pins', area: 'app', label: 'Open quickly', icon: 'zap', sizes: ['long'], size: 'long', pitch: 'Your own shortcuts to the functions of the app, changeable right here.' },
  { id: 'milestones', area: 'flow', label: 'Milestones', icon: 'star', sizes: ['s', 'w'], size: 's', pitch: 'All milestones of all areas on one page.' },
  { id: 'tipweek', area: 'app', label: 'Tip of the week', icon: 'bulb', sizes: ['w', 'l', 'long'], size: 'long', pitch: 'One thing the app can do, a new one every week, with one button.' },
  { id: 'bikes', area: 'bikes', label: 'Bikes|place', icon: 'bike', sizes: ['l', 'long'], size: 'long', pitch: 'Your bikes with their km and what is due.' },
  { id: 'year', area: 'trips', label: 'Last 12 months', icon: 'chart', sizes: ['long'], size: 'long', pitch: 'Km, trips and nights of the last 12 months in one row.' },
  { id: 'features', area: 'app', label: 'What the app can do', icon: 'info', sizes: ['s', 'w'], size: 's', pitch: 'Everything the app can do, and what is new.' },
  { id: 'inbox', area: 'today', label: 'Inbox', icon: 'inbox', sizes: ['s'], size: 's', pitch: 'Notes from on the way, to sort.' },
  { id: 'data', area: 'app', label: 'Data and backup', icon: 'data', sizes: ['s', 'w'], size: 's', pitch: 'Backup, restore and import (lives under Me).' },
  // v0.101.0 Design-Refresh P2 (H1, Noah «h1-h6 freigeben»): new tiles, marked «neu» for two weeks
  { id: 'week', area: 'flow', label: 'This week', icon: 'flow', sizes: ['l', 'long'], size: 'l', since: '0.101.0', pitch: 'Monday to Sunday: what you did each day, rides and Im Flow.' },
  { id: 'month', area: 'bikes', label: 'Bike this month', icon: 'bike', sizes: ['w', 'l'], size: 'w', since: '0.101.0', pitch: 'The km of this month, against last month.' },
  { id: 'nextms', area: 'flow', label: 'Next milestone', icon: 'star', sizes: ['w', 'l'], size: 'w', since: '0.101.0', pitch: 'How far to the next 1000 km of a bike, or the next number of trips.' },
  // v0.102.0 «Vorschlag und Challenge» (D1b, Noah «d1-d5 freigeben»)
  { id: 'suggest', area: 'today', label: 'Swim or sauna today?', icon: 'sun', sizes: ['w', 'l'], size: 'l', since: '0.102.0', pitch: 'A suggestion for today with alternatives; any of them can become a challenge.' },
  // v0.116.0 «Strava-Verbindung» (S4): the last fetch from Strava; it goes on top of the wall once, when this device connects
  // «Training» TR1 (Noah 13.10.2026 5a): the tile becomes «Letzte Aktivität», the newest activity with its zones
  { id: 'strava', area: 'bikes', label: 'Strava', icon: 'bike', sizes: ['w', 'l'], size: 'w', since: '0.116.0', pitch: 'The last fetch from Strava: new rides, the km per bike and what waits to be checked. The newest activity stands at the top of Today.' },
  // v0.127.0 «Tages-Check» 2 (mockup T3, Noah «T1–T4 freigegeben»): the balance ring, the morning check, the 15 questions
  { id: 'balance', area: 'flow', label: 'Your balance', icon: 'flow', sizes: ['l', 'long'], size: 'l', since: '0.132.0', pitch: 'Nine areas of your last 7 days in one ring, from the questions and your data.' },
  // WG «Wi gaht's?» takes over the daily check: the tile of its two fixed rounds (the id stays, so a stored wall keeps it)
  // Tages-Check back (Noah 18.10.2026 «3 a und b», mockup T3c): the questions folded on Heute, with their page
  { id: 'morningcheck', area: 'flow', label: 'Morning and evening round', icon: 'sun', sizes: ['w', 'l'], size: 'l', since: '0.132.0', pitch: 'The round of «Wi gaht\'s?»: sleep, energy and mood of today and your goal; in the evening your day.' },
  // Paket M #1027 (Noah «1b»): the Chronik-Karte «Früher um diese Zeit» replaces «Vor einem Jahr»; the id stays so a stored wall keeps it
  { id: 'yearago', area: 'trips', label: 'Earlier at this time', icon: 'book', sizes: ['w', 'l'], size: 'w', since: '0.101.0', pitch: 'The trips and rides of this day and month in earlier years, on a small map.' },
  // v0.97.0 «Skitouren»: Touren › Skitouren (home/SkiTile.svelte; in season November–May, quiet outside it)
  { id: 'ski', area: 'trips', label: 'Ski tour', icon: 'bag', sizes: ['s', 'w'], size: 's', since: '0.97.0', pitch: 'Your next ski tour with its backpack check, November to May.' },
  // 0.155.0 «Heute neu geordnet» (HN4, Noah 14.10.2026 «1a 2a 3a 4b HN4 freigegeben»; HN3a, HA1b)
  { id: 'daycard', area: 'today', label: 'Day card', icon: 'sun', sizes: ['long'], size: 'long', since: '0.150.0', pitch: 'Morning, day, evening, night: what fits the time of day, in one card.' },
  // Routine «Das tut mir gut» (mockups D1 + D2, Noah 12.10.2026 «d1-d5 freigeben», 1a: a wide tile at the top of Heute)
  { id: 'routine', area: 'today', label: 'What does me good', icon: 'heart', sizes: ['l', 'long'], size: 'long', since: '0.150.0', pitch: 'A short list of what does you good, ticked off day by day, with days in a row.' },
  // Paket P #293 «Daten-Widget» (Noah 19.10.2026 «2 beides»): km, weather, sleep, HRV, resting pulse next to your normal
  { id: 'values', area: 'flow', label: 'Your values today', icon: 'chart', sizes: ['l', 'long'], size: 'long', since: '0.153.0', pitch: 'Km, weather at home, sleep, HRV and resting pulse, each next to your normal. Only to look at.' },
  { id: 'aktiv', area: 'flow', label: 'Watching today', icon: 'flow', sizes: ['l', 'long'], size: 'long', since: '0.150.0', pitch: 'Sleep, your last activity, the next fixed date and the ways into Aktiv.' },
  // Paket L «Werkzeugkasten» (Noah 19.10.2026 «zb auf home»): only from the tile catalog, not on the ready wall; the bundler sets «since» to the release
  // Paket U3 «Live-Karte» (Noah 19.10.2026 «5a … 1a»): only from the tile catalog, not on the ready wall (HN4 stays); today's trip or a free ride
  { id: 'liveride', area: 'trips', label: 'Start a ride', icon: 'ride', sizes: ['s', 'w'], size: 's', since: '0.159.0', pitch: 'The live map: where you are, the next shop and climb, arrival and light.' },
  // UI-Ziele (Noah 20.10.2026 «freigabe»): the diary of «Tagebuch wie Day One» from Heute; only from the catalog
  { id: 'diary', area: 'today', label: 'Diary|tile', icon: 'book', sizes: ['s', 'w'], size: 's', since: '0.169.0', pitch: 'Write today\'s entry in your diary, or dictate it.' },
  { id: 'tools', area: 'app', label: 'Toolbox', icon: 'wrench', sizes: ['s', 'w'], size: 's', since: '0.153.0', pitch: 'Calculator, units, time zones, compass, phrases, PDF and photos.' },
];
/** v0.101.0: the tiles that came with the Design-Refresh; a stored wall of before gets them once. */
export const ADDED_0101 = ['week', 'month', 'nextms', 'yearago'];
/** v0.102.0: the suggestion tile; a stored wall of before gets it once, after Im Flow. */
export const ADDED_0102 = ['suggest'];
/** v0.127.0: the tiles of the daily check; a stored wall of before gets them once, after Im Flow (WG: without «Deine 15 Fragen»). */
export const ADDED_0127 = ['balance', 'morningcheck'];
/**
 * WG «Wi gaht's?» takes over the daily check: the old daily-check tiles (the small «Tagescheck» and
 * «Deine 15 Fragen») are gone; a stored wall that still has them loses them when it is read.
 */
export const GONE = ['check', 'questions']; // Noah 04.11.2026 «ein Fragebogen»: «Deine 15 Fragen» is gone too, its questions are in «Deine Fragen»
export const TILE = Object.fromEntries(TILES.map((x) => [x.id, x]));

/**
 * «Heute neu» N2 (Noah 20.10.2026 15:49 «1a 2a 3a und b 4b 5a»): the ready wall, top to bottom: «Your body
 * today» with the check beside the Aktiv tiles, «This week» beside the balance ring, the next trip beside «Up
 * now» (what is due; shown only when something is), the bikes, then 8 shortcuts. A computer shows two tiles
 * side by side, a phone one under the other. A wall stored before (v < 10) becomes this wall once. Every
 * other tile is still in the catalog («Add a tile»).
 */
export const READY = [
  ['haken', 'long'], // «Heute abhaken» (Noah 23.11.2026 «2a»): the very first block of Heute, before the body band
  ['pins', 'long'], // «Favoriten» (Noah 27.11.2026 «1-5a», 1a, moved by Noah 29.11.2026 «b», impeccable F-13): right under «Heute abhaken», the main thing of Heute comes first
  ['body', 'l'], // «Dein Körper heute» as a band (Noah 23.11.2026 «1-4a», point 1a): right under the greeting
  ['meinetour', 'long'], // «Meine Tour» (Plan 2a, Noah 08.11.2026 «2 a»): right under the greeting, only while a tour is planned
  ['meditation', 'long'],
  ['moment', 'long'], // «Heute als Begleiter» PR 4 (Noah 28.10.2026): the moment you are in, right under the habits
  ['spruch', 'long'], // «Spruch zum Einstieg» (Noah 07.11.2026): right under the moment card, so it stays within the first screens
  ['discover', 'long'], // PR 5: one function a day right under it
  ['wochentraum', 'long'], // «Traum der Woche» (Noah 07.11.2026): shows only while a dream fits
  ['weighin', 'long'],
  ['acts', 'l'],
  ['heutecheck', 'w'], // «Heute-Check» (Noah 30.10.2026 «1-5a»): always there, leads to the questionnaire
  ['week', 'l'],
  ['balance', 'l'],
  ['strava', 'l'],
  ['vo2max', 'w'], // «VO2max auf Heute» (Noah 28.10.2026): shows in «Dein Körper», only with a value
  ['trip', 'l'],
  ['important', 'l'],
  ['bikes', 'long'],
].map(([id, size]) => ({ id, size }));
/** The ready wall of «Heute neu» A «Ein Blick» (0.165.0–0.166.x, v 9), kept for the record and its tests. */
export const READY_A = [
  ['important', 'l'],
  ['trip', 'l'],
  ['du', 'l'],
  ['week', 'l'],
  ['bikes', 'long'],
  ['fn:trip', 's'],
  ['fn:note', 's'],
  ['fn:km', 's'],
  ['fn:care', 's'],
  ['fn:gear', 's'],
  ['fn:wear', 's'],
  ['fn:templates', 's'],
  ['fn:favorites', 's'],
].map(([id, size]) => ({ id, size }));
/**
 * 0.155.0 «Heute neu geordnet» (HN4, Noah 14.10.2026 21:51 «1a 2a 3a 4b HN4 freigegeben», HN4b 22:13): the
 * ready wall, top to bottom: the small meditation card, the day card, «Important today» as one line, Im Flow
 * with the compact balance beside it, This week beside «Swim or sauna?», the bike month, the series, a year
 * ago and the milestones, the trip card, Aktiv over the whole row, the small tiles, the bikes and the 12 months.
 * These tiles left it (they are still in the catalog, «+» brings any of them back): REMOVED_0155.
 */
export const READY_0155 = [
  ['meditation', 'long'],
  ['daycard', 'long'],
  ['important', 'long'],
  ['routine', 'long'], // Routine «Das tut mir gut» (D1 1a «ganz oben»): right under the head of HN4, which stays as it is
  ['flow', 'l'],
  ['balance', 'l'],
  ['week', 'l'],
  ['suggest', 'l'],
  ['month', 'w'],
  ['series', 'w'],
  ['yearago', 'w'],
  ['milestones', 'w'],
  ['trip', 'long'],
  ['aktiv', 'long'],
  ['values', 'long'], // Paket P «Daten-Widget» (Noah «2 beides»): right under Aktiv
  ['tipweek', 'long'], // Paket Q #74 (Noah 19.10.2026 «4a»): the tip of the week over the whole row, after Aktiv (the rows of HN4 stay)
  ['play', 's'],
  ['news', 's'],
  ['fn:weigh', 's'],
  ['fn:ride', 's'],
  ['fn:gear', 's'],
  ['fn:templates', 's'],
  ['fn:wish', 's'],
  ['fn:note', 's'],
  ['fn:blocks', 's'],
  ['fn:favorites', 's'],
  ['features', 's'],
  ['inbox', 's'],
  ['data', 's'],
  ['bikes', 'long'],
  ['year', 'long'],
].map(([id, size]) => ({ id, size }));
/**
 * 0.155.0 (HN4 README «Was fällt weg»): the day card shows the round, the quick start and the plan, what to
 * wear, the look back, the km and the bike care in the course of the day; «Tried it yet?» gives its place to
 * Aktiv; «Next milestone» lives in the balance now (HN4b 3a). A stored wall loses them once.
 */
export const REMOVED_0155 = ['morningcheck', 'fn:dayride', 'fn:trip', 'fn:wear', 'fn:wardrobe', 'fn:review', 'fn:debriefs', 'fn:km', 'fn:care', 'try', 'nextms'];
/** 0.155.0: the new pieces of HN4; a stored wall gets them once, in their place. */
export const ADDED_0155 = ['meditation', 'daycard', 'aktiv'];
/** «Heute neu» N2: the tiles on top of the wall; near a trip its card moves up right under them (tripUp). */
export const HEAD_N2 = ['haken', 'pins', 'body', 'meinetour', 'meditation', 'moment', 'weighin', 'discover', 'wochentraum', 'acts', 'vitals']; // PR 4: the moment card too
/** The tiles that stand on top, in this order (the trip card may move up under the day card, tripUp). */
export const HEAD_0155 = ['meditation', 'daycard', 'important'];

// the old sections (0.46 «Customise the start page») and the tiles they became
const FROM_SECTION = { trip: ['trip'], flow: ['flow'], actions: FUNCTIONS.map((f) => `fn:${f.id}`), today: ['important', 'try'], bikes: ['bikes'], year: ['year'] };

/** A size the tile can take: the asked one, else the tile's own. */
export const sizeFor = (id, size) => (TILE[id]?.sizes.includes(size) ? size : TILE[id]?.size ?? 's');

/**
 * A stored wall made safe: unknown tiles and doubles go, sizes are fixed. Without a stored wall the
 * ready one, minus the sections switched off in the old layout (legacy, e.g. { off: ['year'] }).
 * → [{ id, size }]
 */
export function wallOf(value, legacy = null) {
  if (value && Array.isArray(value.tiles)) {
    // «Heute neu» N2 (Noah 20.10.2026 «5a»; A «1A» before it was v 9): a wall of before (v < 10) becomes the new ready wall once
    if ((value.v ?? 1) < 10) return READY.map((x) => ({ ...x }));
    // Noah 21.10.2026 «Körperwerte … ok»: a wall of N2 (v 10) gets «Körperwerte» once; taken away after that, it stays away
    const w = (value.v ?? 1) < 11 ? withVitals(wallBefore5(value)) : wallBefore5(value);
    // P6 «Heute ergänzen» (Noah 21.10.2026 «2b»): a wall of before (v < 12) gets meditation, the weekly weight and the last activity once
    const p6 = (value.v ?? 1) < 12 ? withP6(w) : w;
    // «Heute ruhiger» (Noah 26.10.2026 «2a»): a wall of before (v < 13) loses its double tiles once; they stay in the catalog
    const calm = (value.v ?? 1) < 13 ? withoutDoubles(p6) : p6;
    // «VO2max auf Heute» (Noah 28.10.2026 «2 a und b»): a wall of before (v < 14) gets the VO2max tile once
    const vo2 = (value.v ?? 1) < 14 ? withVo2(calm) : calm;
    // «Heute als Begleiter» PR 4 (Noah 28.10.2026): a wall of before (v < 15) gets the moment card once
    const mo = (value.v ?? 1) < 15 ? withMoment(vo2) : vo2;
    // PR 5 (Noah 28.10.2026): a wall of before (v < 16) gets the card «Discover» once, under the moment card
    const di = (value.v ?? 1) < 16 ? withDiscover(mo) : mo;
    // «Heute-Check» (Noah 30.10.2026 «1-5a»): a wall of before (v < 17) gets the tile once
    const hc = (value.v ?? 1) < 17 ? withHeuteCheck(di) : di;
    // «Schnell öffnen» (Noah 01.11.2026 «5a»): a wall of before (v < 18) swaps the 8 small tiles for the tile with your pins once
    const pi = (value.v ?? 1) < 18 ? withPins(hc) : hc;
    // «Spruch zum Einstieg» (Noah 07.11.2026): a wall of before (v < 19) gets the tile once, right under the moment card
    const sp = (value.v ?? 1) < 19 ? withSpruch(pi) : pi;
    // «Traum der Woche» (Noah 07.11.2026 «1a»): a wall of before (v < 20) gets the tile once, under «Discover»
    const wt = (value.v ?? 1) < 20 ? withWochentraum(sp) : sp;
    // «Meine Tour» (Plan 2a, Noah 08.11.2026 «2 a»): a wall of before (v < 21) gets the card once, on top
    const mt = (value.v ?? 1) < 21 ? withMeineTour(wt) : wt;
    // «Dein Körper heute» as a band (Noah 23.11.2026 «1-4a», point 1a): a wall of before (v < 22) gets it on top once; moved or taken away after that, it stays so
    const bn = (value.v ?? 1) < 22 ? withBanner(mt) : mt;
    // «Heute abhaken» (Noah 23.11.2026 «2a»): a wall of before (v < 23) gets the block on top once; moved or taken away after that, it stays so
    const hk = (value.v ?? 1) < 23 ? withHaken(bn) : bn;
    // «Favoriten» (Noah 27.11.2026 «1-5a», step 2, 1a): a wall of before (v < 24) gets the tile once; moved or taken away after that, it stays so
    // (Noah 29.11.2026 «b», impeccable F-13: it stands right under «Heute abhaken»; a wall of v 24 with the tile first and the block second swaps them once)
    const v = value.v ?? 1;
    const pn = v < 24 ? withPinsTop(hk) : v === 24 ? pinsUnderHaken(hk) : hk;
    // «Doppeltes weg» (Noah «1a» 29.12.2026, Heute-Test mit echtem Backup): a wall of before (v < 26) loses the tiles that only say again what the block «Heute abhaken» and the band «Dein Körper heute» say, once; they stay in the catalog
    return v < 26 ? withoutRepeats(pn) : pn;
  }
  const off = new Set((Array.isArray(legacy?.off) ? legacy.off : []).flatMap((k) => FROM_SECTION[k] ?? []));
  return READY.filter((x) => !off.has(x.id)).map((x) => ({ ...x }));
}

/** The wall as HN4 read it (v 1–8, 0.155.0–0.163.0), kept for the record and its tests. → [{ id, size }] */
export function wallOf8(value, legacy = null) {
  if (value && Array.isArray(value.tiles)) {
    const out = wallBefore5(value);
    const hn4 = (value.v ?? 1) < 5 ? toHN4(out) : out;
    const r = (value.v ?? 1) < 7 ? withRoutine(hn4) : hn4;
    return (value.v ?? 1) < 8 ? withValues(withTip(r)) : r;
  }
  const off = new Set((Array.isArray(legacy?.off) ? legacy.off : []).flatMap((k) => FROM_SECTION[k] ?? []));
  return READY_0155.filter((x) => !off.has(x.id)).map((x) => ({ ...x }));
}

/**
 * 0.155.0 HN4: a wall stored before (v < 5) in the new order. The tiles of the ready wall that it has (and the
 * new ones, ADDED_0155) come in the order and size of HN4; the removed ones (REMOVED_0155) go; the tiles it has
 * beyond the ready wall (added by hand, e.g. Strava) keep their order and stand after the small tiles, before
 * the bikes. A tile taken away by hand before stays away. → [{ id, size }]
 */
export function toHN4(tiles = []) {
  const had = new Set(tiles.map((x) => x.id));
  const known = new Set(READY_0155.map((x) => x.id));
  const main = READY_0155.filter((x) => had.has(x.id) || ADDED_0155.includes(x.id)).map((x) => ({ ...x }));
  const extra = tiles.filter((x) => !known.has(x.id) && !REMOVED_0155.includes(x.id)).map((x) => ({ id: x.id, size: sizeFor(x.id, x.size) }));
  const at = main.findIndex((x) => x.id === 'bikes' || x.id === 'year');
  main.splice(at < 0 ? main.length : at, 0, ...extra);
  return main;
}

/**
 * HN4 4b (Noah «4b»): on the day before a trip and on its days the trip card moves up, right under the day
 * card (else under the tiles on top). Only what shows moves; the stored wall stays as it is. → tiles
 */
export function tripUp(tiles, near) {
  const i = tiles.findIndex((x) => x.id === 'trip');
  if (!near || i < 0) return tiles;
  const rest = tiles.filter((x) => x.id !== 'trip');
  const d = rest.findIndex((x) => x.id === 'daycard');
  let at = d + 1;
  if (d < 0) {
    at = 0;
    while (at < rest.length && (HEAD_0155.includes(rest[at].id) || HEAD_N2.includes(rest[at].id))) at++;
  }
  if (at >= i) return tiles; // already high enough
  rest.splice(at, 0, tiles[i]);
  return rest;
}

/** The steps of the walls stored before 0.155.0 (v 1–4), as they were. */
export function wallBefore5(value) {
  const seen = new Set();
  // WG: the old daily-check tiles (GONE) are filtered out like any tile that is no more
  const out = value.tiles.filter((x) => x && TILE[x.id] && !GONE.includes(x.id) && !seen.has(x.id) && seen.add(x.id)).map((x) => ({ id: x.id, size: sizeFor(x.id, x.size) }));
  // v0.101.0 (H1 «neue Bausteine kommen als Kacheln dazu»): a wall stored before gets the new tiles
  // once, after Im Flow (else at the end); taken away later, they stay away (the wall is v 2 then).
  if ((value.v ?? 1) < 2) {
    const add = ADDED_0101.filter((id) => !seen.has(id)).map((id) => ({ id, size: TILE[id].size }));
    const at = out.findIndex((x) => x.id === 'flow');
    out.splice(at < 0 ? out.length : at + 1, 0, ...add);
  }
  // v0.102.0: the suggestion tile once, right after Im Flow (else at the end)
  if ((value.v ?? 1) < 3 && !seen.has('suggest')) {
    const at = out.findIndex((x) => x.id === 'flow');
    out.splice(at < 0 ? out.length : at + 1, 0, { id: 'suggest', size: TILE.suggest.size });
  }
  // v0.127.0 «Tages-Check» 2: the balance and the morning check once, after Im Flow (WG: now the round tile)
  if ((value.v ?? 1) < 4) {
    const add = ADDED_0127.filter((id) => !out.some((x) => x.id === id)).map((id) => ({ id, size: TILE[id].size }));
    const at = out.findIndex((x) => x.id === 'flow');
    out.splice(at < 0 ? out.length : at + 1, 0, ...add);
  }
  return out;
}
/**
 * Routine «Das tut mir gut» (D1, Noah 1a): a wall stored before (v < 7) gets the routine once, right under the
 * tiles on top (HEAD_0155: meditation, day card, Important today; without them: on top). Taken away after that
 * (the wall is v 7 then), it stays away. Paket C: Tages-Check took v 6, so the routine is v 7. → tiles
 */
export function withRoutine(tiles = []) {
  if (tiles.some((x) => x.id === 'routine')) return tiles;
  let at = 0;
  while (at < tiles.length && HEAD_0155.includes(tiles[at].id)) at++;
  const out = [...tiles];
  out.splice(at, 0, { id: 'routine', size: TILE.routine.size });
  return out;
}
/**
 * Paket P «Daten-Widget» (Noah 19.10.2026 «2 beides»): a wall stored before (v < 8) gets «Your values today» once,
 * right under Aktiv. Without Aktiv it is not added (the catalog «+» has it). Taken away after that, it stays away. → tiles
 */
export function withValues(tiles = []) {
  if (tiles.some((x) => x.id === 'values')) return tiles;
  const at = tiles.findIndex((x) => x.id === 'aktiv');
  if (at < 0) return tiles;
  const out = [...tiles];
  out.splice(at + 1, 0, { id: 'values', size: TILE.values.size });
  return out;
}
/**
 * Paket Q #74 (Noah 19.10.2026 «4a»): a wall stored before (v < 8) gets the tip of the week once, right after
 * Aktiv (else before the bikes and the year, else at the end). Taken away after that (the wall is v 8 then), it stays away. → tiles
 */
export function withTip(tiles = []) {
  if (tiles.some((x) => x.id === 'tipweek')) return tiles;
  const out = [...tiles];
  const a = out.findIndex((x) => x.id === 'aktiv');
  const b = out.findIndex((x) => x.id === 'bikes' || x.id === 'year');
  out.splice(a >= 0 ? a + 1 : b >= 0 ? b : out.length, 0, { id: 'tipweek', size: TILE.tipweek.size });
  return out;
}
/**
 * Noah 21.10.2026 «Körperwerte … ok»: a wall stored as N2 (v 10) gets «Körperwerte» once, right after «Aktiv heute»
 * (else after «Dein Körper heute», else on top). → tiles
 */
export function withVitals(tiles = []) {
  if (tiles.some((x) => x.id === 'vitals')) return tiles;
  const a = tiles.findIndex((x) => x.id === 'acts');
  const at = a >= 0 ? a + 1 : tiles.findIndex((x) => x.id === 'body') + 1;
  const out = [...tiles];
  out.splice(at, 0, { id: 'vitals', size: TILE.vitals.size });
  return out;
}
/**
 * P6 «Heute ergänzen» (Noah 21.10.2026 «2b», mockups ME1, SN2l, TR1): a wall stored before (v < 12) gets once
 * the meditation card on top (ME1; a small meditation tile on the wall becomes the card), the weekly weight under it
 * (SN2l) and «Last activity» after the balance (TR1; else after the week, else before the bikes, else at the end).
 * Taken away after that, they stay away. → tiles
 */
export function withP6(tiles = []) {
  let out = tiles.filter((x) => x.id !== 'meditation');
  out = [{ id: 'meditation', size: 'long' }, ...(out.some((x) => x.id === 'weighin') ? [] : [{ id: 'weighin', size: 'long' }]), ...out.filter((x) => x.id !== 'weighin')];
  if (!out.some((x) => x.id === 'strava')) {
    const b = out.findIndex((x) => x.id === 'balance');
    const w = out.findIndex((x) => x.id === 'week');
    const k = out.findIndex((x) => x.id === 'bikes');
    const at = b >= 0 ? b + 1 : w >= 0 ? w + 1 : k >= 0 ? k : out.length;
    out.splice(at, 0, { id: 'strava', size: 'l' });
  }
  return out;
}
/**
 * «Heute ruhiger» (Noah 26.10.2026 «2a», mockup H2): tiles that show again what another tile on the wall already
 * shows. A wall of before (v < 13) loses them once, but only while the tile that covers them is on the wall; they stay
 * in the catalog («Add a tile»), and added again later they stay. { double: [tiles that cover it] }
 */
export const DOUBLES = {
  vitals: ['body'], // Körperwerte: the same values as «Dein Körper heute» (all six behind «Details»)
  values: ['body'], // «Deine Werte heute»
  du: ['body', 'balance'], // «Du heute»: ring, sleep, pulse
  aktiv: ['acts'], // «Aktiv · nur Beobachtung»
  flow: ['acts'], // «Aktiv · letzte 7 Tage» (Im Flow)
  morningcheck: ['body'], // the round: the check sits in «Dein Körper heute»
  series: ['year'], // «Serie und Meilensteine»: the series stands in the 12 months row
  nextms: ['balance'], // «Nächster Meilenstein»: the balance shows it
  milestones: ['balance'], // «Meilensteine»
};
export function withoutDoubles(tiles = []) {
  const has = new Set(tiles.map((x) => x.id));
  return tiles.filter((x) => !(DOUBLES[x.id] ?? []).some((id) => has.has(id)));
}
/**
 * «VO2max auf Heute» (Noah 28.10.2026 «2 a und b»): a wall stored before (v < 14) gets the VO2max tile once, after
 * «Dein Körper heute» and «Aktiv heute» (else at the end). Taken away after that, it stays away. → tiles
 */
export function withVo2(tiles = []) {
  if (tiles.some((x) => x.id === 'vo2max')) return tiles;
  const out = [...tiles];
  const a = Math.max(out.findIndex((x) => x.id === 'body'), out.findIndex((x) => x.id === 'acts'));
  out.splice(a >= 0 ? a + 1 : out.length, 0, { id: 'vo2max', size: TILE.vo2max.size });
  return out;
}
/**
 * «Heute als Begleiter» PR 4 (Noah 28.10.2026 «1a 2a 3a»): a wall stored before (v < 15) gets the moment card once, under the
 * habits card (else on top). Taken away after that, it stays away. → tiles
 */
export function withMoment(tiles = []) {
  if (tiles.some((x) => x.id === 'moment')) return tiles;
  const out = [...tiles];
  const a = out.findIndex((x) => x.id === 'meditation');
  out.splice(a >= 0 ? a + 1 : 0, 0, { id: 'moment', size: TILE.moment.size });
  return out;
}
/** «Heute als Begleiter» PR 5: a wall stored before (v < 16) gets «Discover» once, under the moment card (else under the habits, else on top). */
export function withDiscover(tiles = []) {
  if (tiles.some((x) => x.id === 'discover')) return tiles;
  const out = [...tiles];
  const a = Math.max(out.findIndex((x) => x.id === 'moment'), out.findIndex((x) => x.id === 'meditation'));
  out.splice(a >= 0 ? a + 1 : 0, 0, { id: 'discover', size: TILE.discover.size });
  return out;
}
/**
 * «Heute-Check» (Noah 30.10.2026 «1-5a»): a wall stored before (v < 17) gets the tile once, right after «Dein Körper
 * heute» and «Aktiv heute» (else at the end). Taken away after that, it stays away. → tiles
 */
export function withHeuteCheck(tiles = []) {
  if (tiles.some((x) => x.id === 'heutecheck')) return tiles;
  const out = [...tiles];
  const a = Math.max(out.findIndex((x) => x.id === 'body'), out.findIndex((x) => x.id === 'acts'));
  out.splice(a >= 0 ? a + 1 : out.length, 0, { id: 'heutecheck', size: TILE.heutecheck.size });
  return out;
}

/** «Traum der Woche»: a wall stored before (v < 20) gets the tile once, under «Discover» (else under the moment card; a wall without both stays as it is). Taken away after that, it stays away. */
export function withWochentraum(tiles = []) {
  if (tiles.some((x) => x.id === 'wochentraum')) return tiles;
  const out = [...tiles];
  const a = Math.max(out.findIndex((x) => x.id === 'discover'), out.findIndex((x) => x.id === 'moment'));
  if (a < 0) return tiles; // the person made the wall their own without the moment cards: nothing to hang it under
  out.splice(a + 1, 0, { id: 'wochentraum', size: TILE.wochentraum.size });
  return out;
}

/** The 8 small tiles that «Open quickly» used to show (the ready wall of before v 18). */
export const OLD_QUICK = ['fn:trip', 'fn:note', 'fn:km', 'fn:care', 'fn:gear', 'fn:wear', 'fn:templates', 'fn:favorites'];
/** «Schnell öffnen» (Noah 01.11.2026 «5a»): the 8 small tiles go, the tile with your pins stands where the first one stood. They stay in the catalog. */
export function withPins(tiles = []) {
  if (tiles.some((x) => x.id === 'pins')) return tiles;
  const at = tiles.findIndex((x) => OLD_QUICK.includes(x.id));
  if (at < 0) return tiles; // the person made the wall their own without them: nothing to swap
  const out = tiles.filter((x) => !OLD_QUICK.includes(x.id));
  out.splice(at, 0, { id: 'pins', size: TILE.pins.size });
  return out;
}
/**
 * «Spruch zum Einstieg» (Noah 07.11.2026 «2a»): a wall stored before (v < 19) gets the tile once, right under the moment card (else
 * under the trip card, else at the end). Taken away after that, it stays away. → tiles
 */
export function withSpruch(tiles = []) {
  if (tiles.some((x) => x.id === 'spruch')) return tiles;
  const out = [...tiles];
  const a = ['moment', 'trip'].map((id) => out.findIndex((x) => x.id === id)).find((i) => i >= 0);
  out.splice(a !== undefined ? a + 1 : out.length, 0, { id: 'spruch', size: TILE.spruch.size });
  return out;
}
/**
 * «Meine Tour» (Plan 2a, Noah 08.11.2026 «2 a»): a wall stored before (v < 21) gets the card once, on top (right under the
 * greeting): before the first of the tiles that open Heute (habits, moment card, trip card, «Up now»). A wall without any of
 * them was made the person's own: it stays as it is (the card is in the catalog, «Add a tile»). Taken away after that, it
 * stays away. The card shows only while a tour is planned. → tiles
 */
export function withMeineTour(tiles = []) {
  if (tiles.some((x) => x.id === 'meinetour')) return tiles;
  const at = tiles.findIndex((x) => ['meditation', 'moment', 'trip', 'important'].includes(x.id));
  if (at < 0) return tiles;
  const out = [...tiles];
  out.splice(0, 0, { id: 'meinetour', size: TILE.meinetour.size });
  return out;
}
/**
 * «Dein Körper heute» as a band right under the greeting (Noah 23.11.2026 «1-4a», point 1a): a stored wall that still has the tile
 * gets it on the first place once (the tile of a wall that took it away stays away). → tiles
 */
/** «Heute abhaken» (Noah 23.11.2026 «2a»): the block is the first tile; a wall that has it already stays as it is. */
export function withHaken(tiles = []) {
  if (tiles.some((x) => x.id === 'haken')) return tiles;
  return [{ id: 'haken', size: 'long' }, ...tiles];
}

/** «Favoriten» (Noah 27.11.2026 «1-5a», 1a «alle Favoriten direkt auf Heute»): the tile stands right under «Heute abhaken» (Noah 29.11.2026 «b»), or first when the wall has no block; a wall that lacks it gets it. */
export function withPinsTop(tiles = []) {
  const rest = tiles.filter((x) => x.id !== 'pins');
  rest.splice(rest.findIndex((x) => x.id === 'haken') + 1, 0, { id: 'pins', size: TILE.pins.size });
  return rest;
}

/** A wall of v 24 as shipped (the tile first, the block second): the block goes first, once. Anything else stays as the person put it. */
export function pinsUnderHaken(tiles = []) {
  return tiles[0]?.id === 'pins' && tiles[1]?.id === 'haken' ? [tiles[1], tiles[0], ...tiles.slice(2)] : tiles;
}

export function withBanner(tiles = []) {
  const i = tiles.findIndex((x) => x.id === 'body');
  if (i <= 0) return tiles;
  const out = [...tiles];
  const [b] = out.splice(i, 1);
  out.unshift(b);
  return out;
}
/**
 * «Doppeltes weg» (Noah «1a» 29.12.2026): tiles under «More» that repeated the numbers and ticks standing higher on Heute (Heute-Test: resting pulse, HRV
 * and sleep stood in six places). A wall of before (v < 26) loses them once, but only while the block or band that covers them is on the wall; taken from the catalog again later, they stay. → tiles
 */
export const REPEATS = {
  flow: ['haken'], // «Noch offen heute» (7 days, Pendeln): the block «Heute abhaken» ticks the same things
  aktiv: ['haken'], // «Beobachtung heute»: sleep and last activity stand in «Dein Körper heute» and «Letzte Aktivität»
  vitals: ['body'], // «Körperwerte»
  values: ['body'], // «Deine Werte heute»
  du: ['body', 'balance'], // «Du heute»
};
export function withoutRepeats(tiles = []) {
  const has = new Set(tiles.map((x) => x.id));
  return tiles.filter((x) => !(REPEATS[x.id] ?? []).some((id) => has.has(id)));
}
/** The record to store (v 26: tiles that only repeat others left once; v 25: the tile «Favoriten» moved under «Heute abhaken» once; v 24: the tile «Favoriten» came once; v 23: «Heute abhaken» came once; v 22: the body band moved to the first place once; v 21: the card «My tour» came once; v 20: the tile «Traum der Woche» came once; v 19: the tile «Spruch» came once; v 18: the 8 small tiles became the tile with your pins once; v 17: the Heute-Check tile came once; v 16: the card «Discover» came once; v 15: the moment card came once; v 14: the VO2max tile came once; v 13: «Heute ruhiger», the double tiles went once; v 12: P6 «Heute ergänzen» came once; v 11: «Körperwerte» came once; v 10: «Heute neu» N2; v 9: «Heute neu» A; v 5: the order of 0.155.0 HN4; v 6: «Deine 15 Fragen» is back; v 7: the routine came once; v 8: «Your values today» (P) and the tip of the week (Q) came once). */
export const wallRecord = (tiles) => ({ v: 26, tiles: tiles.map((x) => ({ id: x.id, size: sizeFor(x.id, x.size) })) });

/** Move tile `id` to place `to` (0 … n − 1). */
export function moveTile(tiles, id, to) {
  const i = tiles.findIndex((x) => x.id === id);
  if (i < 0) return tiles;
  const out = [...tiles];
  const [x] = out.splice(i, 1);
  out.splice(Math.max(0, Math.min(out.length, to)), 0, x);
  return out;
}
/** One place earlier (dir −1) or later (+1). */
export const stepTile = (tiles, id, dir) => moveTile(tiles, id, tiles.findIndex((x) => x.id === id) + dir);
/** The next size the tile can take (round). */
export function nextSize(id, size) {
  const list = TILE[id]?.sizes ?? ['s'];
  return list[(list.indexOf(size) + 1) % list.length];
}
export const resizeTile = (tiles, id, size) => tiles.map((x) => (x.id === id ? { ...x, size: sizeFor(id, size) } : x));
export const removeTile = (tiles, id) => tiles.filter((x) => x.id !== id);
/** Add a tile at the end (or nothing when it is there already). */
export const addTile = (tiles, id) => (!TILE[id] || tiles.some((x) => x.id === id) ? tiles : [...tiles, { id, size: TILE[id].size }]);

/** The catalog, by area, filtered by a search word (label and pitch, already translated by `tr`). */
export function catalog(query = '', tr = (s) => s, hidden = []) {
  const q = query.trim().toLowerCase();
  const hit = (x) => !q || `${tr(x.label)} ${tr(x.pitch ?? '')}`.toLowerCase().includes(q);
  return AREAS.map((a) => ({ ...a, tiles: TILES.filter((x) => x.area === a.key && hit(x) && !hidden.includes(x.id)) })).filter((a) => a.tiles.length);
}

/**
 * «KI entfernen» (Schritt 7): tiles that are gone for good (the tile «Helper» of the removed AI helper) leave the
 * wall that shows, but an old wall keeps them stored. keepHidden puts them back where they stood when the shown
 * wall is saved (moved, resized, a tile added or taken away).
 */
export const REMOVED_TILES = ['helper'];
// Tiles that show only once they have a value (a VO2max from a watch); without one they stay away.
export const VALUE_TILES = ['vo2max', 'wochentraum'];
export const hideTiles = (tiles, hidden = []) => (hidden.length ? tiles.filter((x) => !hidden.includes(x.id)) : tiles);
export function keepHidden(next, stored, hidden = []) {
  const out = next.filter((x) => !hidden.includes(x.id));
  stored.forEach((x, i) => {
    if (hidden.includes(x.id)) out.splice(Math.min(i, out.length), 0, x);
  });
  return out;
}

/** Idea 1: a «New» dot for two weeks after the version that brought the tile. */
export const NEW_DAYS = 14;
export function isNew(tile, today, news = NEWS_INDEX_ALL) {
  if (!tile?.since) return false;
  const e = news.find((x) => compareVersions(x.version, tile.since) === 0);
  if (!e?.date) return false;
  const days = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${e.date}T00:00:00Z`)) / 864e5);
  return days >= 0 && days < NEW_DAYS;
}
