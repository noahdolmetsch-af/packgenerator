import { readCfg, menuPlaces, visibleTabs, startTab } from './anpassen.js'; // «Anpassen» (Noah 20.10.2026 «2a 4a»)
import { inBereich } from './vorschlaege/bereich.js'; // «Vorschläge unter einem Dach» (Noah «1-5a» 02.01.2027): which addresses belong to the area

/**
 * Start actions from anywhere (v0.19.6): the "New" sheet, the search and the start page open
 * another page with something already started. The wish is kept in localStorage (the page reads
 * it when it opens) and an event tells a page that is already open.
 */
const keep = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: the page opens without the dialog */
  }
};

/** Read a wish once (and forget it). */
export function take(key) {
  try {
    const v = localStorage.getItem(key);
    localStorage.removeItem(key);
    return v;
  } catch {
    return null;
  }
}

/**
 * Open the "New" sheet: 'all' (everything) or 'km'. 'list' (plan a trip) opens the "New trip"
 * window straight away (v0.30.0, Noah finding 2: area, start and building blocks are all in it).
 */
export const openNew = (mode = 'all') => (mode === 'list' ? newTrip('standard') : window.dispatchEvent(new CustomEvent('pg:new', { detail: mode })));

/** A trip becomes the one Pack and Ride day show. */
export const openTrip = (id) => keep('pack.currentTrip', id);

/** The tour Pack and Ride day show on this device (null: none chosen yet). */
export function currentTripId() {
  try {
    return localStorage.getItem('pack.currentTrip');
  } catch {
    return null;
  }
}

/**
 * v0.35.0 (AP29): open another trip at one of its pages (the "In progress" list in the trip band).
 * The trip pages read the chosen trip when they open, so the App opens the page afresh
 * (event 'pg:switchtrip'), also when the address stays the same (#/pack → #/pack).
 */
export function switchTrip(id, href) {
  openTrip(id);
  if (location.hash !== href) location.hash = href;
  window.dispatchEvent(new Event('pg:switchtrip'));
}

/**
 * v0.30.2 (L5): the event preparation is the trip's: Today's line opens the trip (Plan, #/pack)
 * with "Before the trip" open, where the tasks are ticked off.
 */
export function openPrep(id) {
  openTrip(id);
  keep('pack.before', id);
}

/**
 * New packing list: from a template (its id), 'last' (copy the last trip on the bike, or of the
 * area) or 'standard'. domain (v0.21.0): the area chosen in the "New" sheet. back: the address «Discard» returns to.
 */
export function newTrip(startFrom, domain = null, back = null) {
  keep('pack.startFrom', startFrom);
  if (domain) keep('pack.domain', domain);
  // Impeccable Vorlagen 01.01.2027: «Discard» in the window leads back to the page it was opened from (the templates), not to the trip behind it
  if (back) keep('pack.newBack', back);
  location.hash = '#/pack';
  window.dispatchEvent(new Event('pg:newtrip'));
}

/**
 * v0.25.1 (Noah 1a): a day ride in one tap. Pack makes the trip without a dialog (dayride.js) and
 * opens it with "Change" and "Undo". The App takes the wish to Pack when another page is open.
 */
export function dayRide(bikeId = null) {
  // WS2 tip (Noah 14.10.2026 «2a»): the tip «Schnellstart» (tips.js, run 'dayRide') makes the Quick start
  if (!(typeof bikeId === 'string' && bikeId)) return quickRide();
  // v0.46.0 (Noah 14a, 19a): "tagestour factor" and "Other bike" on Today: the ride on that bike.
  keep('pack.dayRide', typeof bikeId === 'string' && bikeId ? bikeId : '1');
  location.hash = '#/pack';
  window.dispatchEvent(new Event('pg:dayride'));
}

/**
 * WS2 «Wieder sichtbar» (Noah 14.10.2026 «1a 2b 3a ws1-ws7 freigeben», tip «2a»): «Quick start» in
 * «New», the search and the tips makes the trip by the same rules as the Quick start on Today
 * (quickstart.js: today, 2.5 h, the bike ridden last, the standard items, the home forecast).
 * Pack makes it and opens it with «Change» and «Undo», as the day ride. bikeId: a bike named in the search.
 */
export function quickRide(bikeId = null) {
  keep('pack.dayRide', typeof bikeId === 'string' && bikeId ? `quick:${bikeId}` : 'quick');
  location.hash = '#/pack';
  window.dispatchEvent(new Event('pg:dayride'));
}

/**
 * New gear item: Gear opens with the "Add item" dialog.
 * v0.24.0 (Noah): name = what was searched for, so "Add "Spork" as a new item" starts filled in.
 */
export function addItem(name = '') {
  keep('gear.add', typeof name === 'string' && name.trim() ? JSON.stringify({ name: name.trim() }) : '1');
  location.hash = '#/gear';
  window.dispatchEvent(new Event('pg:additem'));
}

/**
 * Quick note from anywhere (the App opens the dialog). prefill: text to start with.
 * v0.25.1 (Noah 3a): bikeId = "Note on a bike" from Today, the bike already chosen.
 */
export const openNote = (prefill = '', bikeId = null) => window.dispatchEvent(new CustomEvent('pg:note', { detail: bikeId ? { text: prefill, bikeId } : prefill }));

/** New bike (v0.23.0, AP07): Bikes opens with the "Add bike" dialog (Today's "Add a bike" link). */
export function wantBike() {
  keep('bikes.add', '1');
  // Noah 1.11.2026 «Velo hinzufügen»: from another tab of Bikes (e.g. Care) the app comes back there after adding
  try {
    const h = location.hash;
    if (/^#\/bikes\?.*tab=(?!setup)/.test(h)) keep('bikes.add.back', h);
  } catch {
    /* no location: nothing to come back to */
  }
  window.dispatchEvent(new Event('pg:addbike'));
}

/**
 * v0.46.0 (Noah 12a, 14a): "What do I wear?" on Today from anywhere (the search command "anziehen"):
 * Today opens its small window with today's clothes.
 */
export function openWear() {
  keep('home.wear', '1');
  if (location.hash !== '#/' && location.hash !== '') location.hash = '#/';
  window.dispatchEvent(new Event('pg:wear'));
}

/**
 * v0.30.0 (Noah 1a): "Your data" from anywhere (the tip "Try a demo"): the page opens the fold and
 * brings it into view. v0.94.0 «Kachel-Wand» (Noah 5a): «Data and backup» lives under Me now.
 * Design-Refresh P9 (I2): «Daten und Backup» is its own page under Ich (#/me/data).
 */
export function openData() {
  location.hash = '#/me/data';
}

/** v0.94.0 «Kachel-Wand»: the tile «Playground» opens the playground sheet under Me. */
export function openPlay() {
  keep('me.play', '1');
  location.hash = '#/me';
  window.dispatchEvent(new Event('pg:play'));
}

/**
 * v0.23.0 (AP07): the page an address shows, e.g. '#/pack/templates' → 'templates'.
 * #/care is the old address of Bikes → Care.
 */
export function pageOf(hash = '', careTab = false) {
  const h = hash || '';
  if (h.startsWith('#/gear/import')) return 'gearimport'; // v0.36.0: "Import prüfen", the staged gear import
  if (h.startsWith('#/gear/supplies')) return 'supplies'; // Paket H (answer 2b): Material › Vorrat
  if (h.startsWith('#/gear/power')) return 'power'; // Strombudget (Noah 19.10.2026 «2a»): Material › Strom
  if (h.startsWith('#/gear/lend')) return 'lend'; // Paket H (answer 5a+b): Material › Ausgeliehen
  if (h.startsWith('#/gear')) return 'gear';
  if (h.startsWith('#/favorites')) return 'favorites';
  if (h.startsWith('#/wardrobe')) return 'wardrobe'; // v0.42.0: the wardrobe (layers and zones)
  if (/^#\/rennsetups(\/|\?|$)/.test(h)) return 'rennsetups'; // «Rennsetups» (Noah «1a» 01.01.2027): the setups of others, part by part
  if (/^#\/bestes-material(\/|\?|$)/.test(h)) return 'bestes'; // «Bestes Material» (Noah «2a» 01.01.2027): the best pieces per area, with the link
  if (h.startsWith('#/blocks/check')) return 'blockcheck'; // v0.66.0 (Noah 4a): «Bausteine prüfen»
  if (h.startsWith('#/blocks/aufraeumen')) return 'packcleanup'; // «Packliste aufräumen» (Noah 21.10.2026 «5a»)
  if (h.startsWith('#/blocks')) return 'blocks'; // v0.26.0 (Noah 2b): building blocks, own page
  if (h.startsWith('#/bikes') || h.startsWith('#/care')) return careTab ? 'care' : 'bikes';
  if (h.startsWith('#/equipment')) return 'equipment'; // «Ausrüstung» (AU1, Noah 15.10.2026 «5b»)
  if (h.startsWith('#/trip/')) return 'between'; // v0.67.0 «Übergänge 1»: the interstitials of a trip
  if (h.startsWith('#/trips/compare')) return 'compare'; // Touren-Idee 44 (Noah 26.10.2026 «1a»): Touren › Nebeneinander
  if (h.startsWith('#/trips/fuel')) return 'fuel'; // Verpflegung (Noah 19.10.2026 «1a»): Touren › Verpflegung
  if (h.startsWith('#/trips/weg')) return 'weg'; // «Weg zum Ziel» (Noah 05.11.2026): Touren › Weg zum Ziel
  if (h.startsWith('#/trips/vorschlaege')) return 'vorschlaege'; // «Tourenvorschläge» (Noah 05.11.2026; own entry «Vorschläge» under Touren › Abenteuer since 20.12.2026)
  if (h.startsWith('#/trips/gemeinden')) return 'gemeinden'; // «Neue Gemeinden» (Noah 27.11.2026 «5a»): Touren › Träume › Neue Gemeinden
  if (h.startsWith('#/trips/dreams')) return 'dreams'; // Paket N: Touren › Träume
  if (h.startsWith('#/trips/abenteuer')) return 'abenteuer'; // «Abenteuer» (Noah 29.11.2026 «1b 2b 3b 4a, alles als 1 Paket»): Touren › Abenteuer › Erlebt | Als Nächstes
  if (h.startsWith('#/quiz')) return 'quiz'; // Paket M «Quiz am Vorabend» (#207): #/quiz, #/quiz/<tripId>
  if (h === '#/gruppenfahrt') return 'groupride'; // Gruppenfahrt für Events (Noah 26.10.2026 «1a»): the page of your group ride
  if (h.startsWith('#/karte/')) return 'card'; // Gruppenfahrt für Events «5a»: a contact card from a QR code
  if (h === '#/live' || h.startsWith('#/live/') || h.startsWith('#/live?')) return 'live'; // Paket U3 «Live-Karte»: #/live, #/live/<tripId>
  if (h === '#/racecheck' || h.startsWith('#/racecheck/') || h.startsWith('#/racecheck?')) return 'raceplan'; // «Rennen detailliert planen» (Noah 27.10.2026 «1b 2b»): the coming races with their Rennen-Check
  if (h === '#/race' || h.startsWith('#/race/') || h.startsWith('#/race?')) return 'race'; // Paket U «Rennen»: Touren › Rennen
  if (h.startsWith('#/travel')) return 'travel'; // «Reise-Links» (Noah 19.10.2026 «5b»): Touren › Reise-Links
  // N1 «Neue Leiste» (Noah 20.10.2026 «2a»): Touren › Fahrten is Auswerten › Fahrten now, same address
  if (isRidesHash(h)) return 'stravarides';
  if (h.startsWith('#/trips')) return 'trips'; // v0.46.1: the trips overview behind «Touren»
  if (h.startsWith('#/komoot/shared')) return 'trips'; // SN1c: a shared komoot tour, its sheet over Touren
  if (h === '#/ski' || h.startsWith('#/ski/') || h.startsWith('#/ski?')) return 'ski'; // v0.97.0 «Skitouren»
  if (h === '#/mountain' || h.startsWith('#/mountain/') || h.startsWith('#/mountain?')) return 'mountain'; // Paket J «Berg, Schnee und Notfall»
  if (h.startsWith('#/pack/templates')) return 'templates';
  if (h.startsWith('#/pack/past')) return 'past'; // v0.25.1 (Noah 3a): Past trips
  if (h.startsWith('#/pack')) return 'pack';
  if (h.startsWith('#/chronik')) return 'chronik'; // Paket M #1027: everything on one time line, one page per month
  if (h.startsWith('#/gelernt')) return 'gelernt'; // Paket M #38: Monatskarte and Jahresbrief
  if (/^#\/jahr(\/|\?|$)/.test(h)) return 'jahr'; // Paket M #208: the year as a picture story
  if (h.startsWith('#/debrief/ride')) return 'rides'; // v0.41.0 (Noah 1): upload a ride, planned vs real
  if (h.startsWith('#/debrief')) return 'debrief';
  if (h.startsWith('#/share/')) return 'share';
  if (h.startsWith('#/mitmachen/')) return 'mitmachen'; // Mini-Tools: what the people asked open, no app data
  if (h.startsWith('#/gruppe/')) return 'gruppe'; // Gruppen-Live-Karte (Noah 25.10.2026 «b»): a friend's view of the group ride
  if (h.startsWith('#/spur-link/')) return 'spurlink'; // Paket S «Reise-Spur»: a tour's read link for the family
  if (h.startsWith('#/tour/')) return 'tour'; // «Tour» (19.10.2026): one finished tour
  if (h.startsWith('#/dabei/')) return 'dabei'; // «Was war dabei» (18.12.2026): one tour's items as photos
  if (h.startsWith('#/spur/')) return 'spur'; // Paket S «Reise-Spur»: one tour's map, days, link and book
  if (h.startsWith('#/ride')) return 'ride';
  if (h.startsWith('#/inbox/vorgaenge')) return 'vorgaenge';
  if (h.startsWith('#/inbox')) return 'inbox';
  if (h.startsWith('#/notes/zusammenhang')) return 'notecontext';
  if (h.startsWith('#/notes')) return 'notes'; // v0.48.0: the Notes page
  if (h.startsWith('#/review')) return 'debrief'; // v0.44.0: the last 12 months; v0.49.0: part of the Rückblick
  if (h.startsWith('#/heatmap')) return 'heatmap'; // «Heatmap» (Noah 20.10.2026): all rides on one map, Touren › Rückblick
  if (h.startsWith('#/tagebuch')) return 'tagebuch'; // «Tagebuch» (Noah 20.10.2026): own page, a tab of Planen
  if (h.startsWith('#/neuland')) return 'neuland'; // «Neuland» (wish #1007): Touren › Rückblick › Neuland
  if (h.startsWith('#/features')) return 'features'; // v0.30.0 (Noah 3a): what the app can do
  if (/^#\/auswerten\/fragen(\/|\?|$)/.test(h)) return 'fragen'; // «Fragen» (Plan 4a, Noah 08.11.2026 «D b»): the first tab of Auswerten
  if (/^#\/auswerten\/fortschritt(\/|\?|$)/.test(h)) return 'fortschritt'; // «Mein Fortschritt» (Noah «1a» 21.12.2026): a tab of Auswerten › Verlauf
  if (/^#\/auswerten\/sportjahr\/[^/?]+/.test(h)) return 'sportrueckblick'; // «Rückblick pro Sportart» (Noah 21.11.2026, S4): Auswerten › Sportjahr › one sport
  if (/^#\/auswerten\/sportjahr(\/|\?|$)/.test(h)) return 'sportjahr'; // «Sportjahr» (Noah 21.11.2026 «1a dann b»): Auswerten › Sportjahr, all sports in hours
  if (/^#\/auswerten\/quellen(\/|\?|$)/.test(h)) return 'quellen'; // «Meine Datenquellen» (Noah 07.11.2026 «1a»): Auswerten › Datenquellen
  if (/^#\/auswerten(\/|\?|$)/.test(h)) return 'auswerten'; // «Aktiv neu» (Noah 22.10.2026 «2a»): the start of Auswerten
  if (h.startsWith('#/flow/impulse')) return 'impulse'; // Paket T «Freie Zeit»: Impulse as a tab of Aktiv (Noah «1a und b»)
  if (h.startsWith('#/flow')) return 'flow'; // v0.51.0 «Im Flow»
  // UI-Test T11 (G1-13): the old address of Inspiration (under Ich) still opens Inspiration
  if (h.startsWith('#/inspiration') || h.startsWith('#/me/inspiration')) return 'inspiration'; // «Inspiration» UC2-1: your own links (sidebar; phone: Ich › Inspiration)
  if (h === '#/hoeren' || h.startsWith('#/hoeren/') || h.startsWith('#/hoeren?')) return 'hoeren'; // «Hören» (Noah 05.12.2026): podcast library, Ich › Hören
  if (h.startsWith('#/assistent')) return 'assistent'; // «Assistent» (Noah 15.10.2026): Frag die App + Hilf mir planen
  if (h.startsWith('#/me/suche')) return 'suchesettings'; // «Suche mit Sprache und Antworten» (Noah 21.10.2026 «5b»)
  if (h.startsWith('#/me/ki-projekte')) return 'aiprojects'; // «Meine KI-Projekte» (Noah 19.10.2026 «2a»)
  if (h.startsWith('#/me/look')) return 'look'; // v0.97.0 Design-Refresh R1: Ich › Darstellung
  if (h.startsWith('#/me/trash')) return 'trash'; // «Zuletzt gelöscht» (Noah 23.11.2026 «1a»): Ich › Daten › Zuletzt gelöscht
  if (h.startsWith('#/me/logbuch')) return 'logbuch'; // «Verbesserungs-Logbuch» (Noah 21.11.2026 «freigabe»): Ich › Logbuch
  if (h.startsWith('#/me/docs/scan')) return 'docscan'; // Dokumente-PDF: «Dokument fotografieren»
  if (h.startsWith('#/me/docs')) return 'docs'; // Dokumente-PDF: Ich › Dokumente
  if (h.startsWith('#/me/connections')) return 'connections'; // package G #155: Ich › Verbindungen
  if (h.startsWith('#/me/agenda')) return 'agenda'; // GA: Ich › Termine und Aufgaben (Google)
  if (h.startsWith('#/me/mail')) return 'mail'; // GM: Ich › Mail (Gmail)
  if (h.startsWith('#/me/fitbit')) return 'fitbit'; // Fitbit über Google (mockup G1): Ich › Daten und Backup › Fitbit
  if (h.startsWith('#/me/data')) return 'data'; // Design-Refresh P9 (I2): Ich › Daten und Backup, its own page
  if (h.startsWith('#/me/compass')) return 'compass'; // Paket N: Ich › Mein Kompass
  if (h.startsWith('#/me/ideen')) return 'wuensche'; // «Vereinfachen» 5: Träume, Wunschliste, Ideen in einer Übersicht
  if (h.startsWith('#/me/next')) return 'next'; // Paket N #68, P7: Ich › Projekt-Ablage
  if (h.startsWith('#/me/album')) return 'album'; // Paket P8: Ich › Fotoalbum
  if (h.startsWith('#/me/mini')) return 'minitools'; // Mini-Tools (Noah 28.10.2026 «2a»): Ich › Mini-Tools
  if (h.startsWith('#/me/freunde')) return 'freunde'; // Paket D «Mit Freunden» (Noah 24.10.2026 «3b»): Ich › Mit Freunden
  if (h.startsWith('#/me/news')) return 'news'; // v0.110.0 Design-Refresh P10 (I11): Ich › Was ist neu
  if (h.startsWith('#/me/phone')) return 'phone'; // Design-Refresh P9 (B35): Ich › Daten › Aufs Handy
  if (h.startsWith('#/zahlen/')) return 'paylink'; // the payer page of an invoice link (mockup QR5, Noah 14.10.2026 04:00)
  if (h.startsWith('#/laden/')) return 'shopbuy'; // the shop link: buy without app or account (mockups SHOP2a + SHOP2b, Noah 14.10.2026 04:00)
  if (h.startsWith('#/me/shop/orders')) return 'shoporders'; // Ich › Bezahlen › Shop › Bestellungen (mockup SHOP3a)
  if (h.startsWith('#/me/shop')) return 'shop'; // Ich › Bezahlen › Shop (mockup SHOP1)
  if (h.startsWith('#/me/pay/bills')) return 'bills'; // Ich › Bezahlen › Zu zahlen (mockup QR9, Noah 14.10.2026 05:10)
  if (h.startsWith('#/me/pay/invoices/')) return 'invoice'; // Ich › Bezahlen › Rechnungen › eine Rechnung (mockups QR1 + QR4)
  if (h.startsWith('#/me/pay/invoices')) return 'invoices'; // Ich › Bezahlen › Rechnungen (mockups QR2 + QR7, Noah 14.10.2026 04:00)
  if (h.startsWith('#/me/handbook')) return 'handbook'; // Ich › Handbuch (mockup HB2, Noah 14.10.2026 «hb freigeben»)
  if (h.startsWith('#/kurse')) return 'kurse'; // «Kursblick» (Noah 22.11.2026): the small app for the prices of gold and the SMI
  if (h.startsWith('#/me/tools')) return 'tools'; // Paket L «Werkzeugkasten»: Touren › Werkzeugkasten
  if (h.startsWith('#/me/links')) return 'weblinks'; // Paket L «Werkzeuge und Links» (Noah «1b»)
  if (h.startsWith('#/me/apps')) return 'miniapps'; // Ich › Kleine Apps (mockup HB2)
  if (h.startsWith('#/me/privacy')) return 'privacy'; // Paket R: Ich › Datenschutz und Nutzung
  if (h.startsWith('#/me/pros')) return 'pros'; // Paket R (Noah 19.10.2026 «4a»): Ich › Velomech und Guide
  if (h.startsWith('#/me/offers') || h.startsWith('#/me/tennis')) return 'offers'; // Termine buchen (mockups BU1, BU4, BU5, Noah 14.10.2026); Bereich «Tennis» (Noah 05.11.2026)
  if (h.startsWith('#/me/pay')) return 'pay'; // Ich › Bezahlen (mockups BZ1 + BZ2b, Noah 14.10.2026)
  if (h.startsWith('#/me/hinweise')) return 'hinweise'; // Paket Q #148: Ich › Hinweise und News
  if (h.startsWith('#/stopps')) return 'stopps'; // «Stopps in der Nähe» (Noah 24.10.2026 «1a»)
  if (h.startsWith('#/wetter')) return 'wetter'; // Paket Y «Wetter-Kern» (Noah 20.10.2026 «1-5a»)
  if (h.startsWith('#/me/push')) return 'push'; // Erinnerungen aufs Handy (Web-Push, Noah 15.10.2026 «1a 2b 3a 4b 5a»)
  if (h.startsWith('#/me/checks')) return 'checks'; // v0.111.0 (mockup V4): Ich › Checks pro Reiseart
  if (h.startsWith('#/me/wohl')) return 'wohl'; // Paket P «Was mir gut tut» (Noah 19.10.2026)
  if (h.startsWith('#/me/idealwoche')) return 'idealwoche'; // «Meine ideale Woche» (Noah «1-5a» 19.12.2026, Frage 5a)
  if (h.startsWith('#/me/weiss')) return 'weiss'; // «Was die App über dich weiss» (Datenfluss, Noah 03.12.2026 «1-5a»)
  if (h.startsWith('#/me/weight')) return 'weight'; // TR6/TR6b: Ich › Meine Daten › Gewicht
  // Tages-Check back (Noah 18.10.2026 «1 a und b»): the morning check, the evening review and the questions are pages of Heute again
  if (CHECK_PAGES.some((x) => h === x || h.startsWith(`${x}/`))) return 'check';
  if (h.startsWith('#/me/abfragen') || /^#\/check(\/|\?|$)/.test(h)) return 'abfragen'; // AB1/AB5: Ich › Deine Abfragen; WG: any other #/check address leads there (redirectOf)
  if (h.startsWith('#/me/history')) return 'history'; // AB4: Ich › Daten › Verlauf
  if (h.startsWith('#/me/analysis')) return 'analysis'; // AB6: Ich › Daten › Auswertung
  if (h.startsWith('#/me/karte')) return 'karte'; // «Karte der App» (Noah 28.10.2026)
  if (h.startsWith('#/me/regeln')) return 'regeln'; // P3 «Warum? und Regeln» (RG3): Ich › So entscheidet die App
  if (h.startsWith('#/me/werte')) return 'werte'; // «Mehr selbst einstellen» (IS 254–258): Ich › Eigene Werte
  if (h.startsWith('#/me/insights')) return 'insights'; // Erkenntnisse (Noah 19.10.2026 «4b» + own page)
  if (h.startsWith('#/me/lists')) return 'lists'; // v0.134.0 «Listen und Typen» (LI1–LI4)
  if (h.startsWith('#/me/reminders')) return 'reminders'; // ER3 (Noah 14.10.2026 «er1-er3 freigabe»): Ich › Erinnerungen
  if (h.startsWith('#/calendar/list/')) return 'list'; // Eigene Listen (Noah 14.10.2026 «1a und b 2 b 3a»): one list
  if (h.startsWith('#/calendar/pflanzen')) return 'plantpass';
  if (h.startsWith('#/calendar')) return 'calendar'; // PL3 (Noah 14.10.2026 «PL1-PL3 freigeben», «1a»): Kalender › Merken
  if (h.startsWith('#/me/frei')) return 'frei'; // Paket T «Freie Zeit»: Ich › Freie Zeit and its eight pages
  if (h.startsWith('#/me/selten')) return 'selten'; // «Vereinfachen» 9: Ich › Selten gebraucht
  if (h.startsWith('#/me/ruhig')) return 'ruhig'; // Paket C «Ruhig und persönlich» (996 Ideen, Noah 24.10.2026 «5a»)
  if (h.startsWith('#/me/alltag')) return 'alltag'; // Paket V «Alltag»: Ich › Alltag (Einkauf, Verträge, Menschen)
  if (h.startsWith('#/me')) return 'me'; // v0.76.0 «Fünf Orte»: «Ich», top right
  if (h.startsWith('#/routine')) return 'routine'; // Routine «Das tut mir gut» (mockup D2): the list, a page of Heute
  if (h.startsWith('#/timer')) return 'timer'; // «Timer» (mockups Z2–Z5): Heute › Timer, its faces and its log
  if (/^#\/day(\/|\?|$)/.test(h)) return 'day'; // «Mein Tag» (Noah 23.11.2026): one day as a timeline, a page of Planen › Woche
  if (h.startsWith('#/week')) return 'week'; // «Woche planen» (WP1–WP3, Noah 15.10.2026 «1a»): its own place
  if (/^#\/quick(\/|\?|$)/.test(h)) return 'quick'; // «Quick Links» (Noah 28.10.2026 «3a»): its own place
  return 'home';
}

/**
 * Gesamttest 19.11.2026 (Noah «a»): an address no page knows («#/does-not-exist») shows «Page not found» with
 * «To Today», no longer Today silently. Today's own addresses are '', '#' and '#/' (with or without a query).
 */
export function isUnknown(hash = '', careTab = false) {
  const path = String(hash || '').split('?')[0];
  if (path === '' || path === '#' || path === '#/') return false;
  return pageOf(hash, careTab) === 'home' && !redirectOf(hash);
}

/**
 * v0.49.0 R1 «Rückblick ruhig» (Noah 4a): the old pages «Letzte 12 Monate» (#/review) and «Touren
 * vergleichen» (#/debrief/compare) are parts of the one Rückblick page now. Their addresses lead there
 * (no dead links): → { hash, spot } (spot: the section to scroll to), or null for every other address.
 */
/**
 * The pages of the daily check (v0.127.0). WG had sent them to «Wi gaht's?»; since 18.10.2026 (Noah «1 a und b»)
 * they are pages of Heute again, and their answers stay in «Wi gaht's?» (its history reads them).
 */
export const CHECK_PAGES = ['#/check/morning', '#/check/evening', '#/check/insights', '#/check/history'];
export function redirectOf(hash = '') {
  const [h, query = ''] = (hash || '').split('?');
  if (h === '#/review' || h.startsWith('#/review/')) return { hash: '#/debrief', spot: 'period', old: '#/review' };
  // «Planen und Rückschau vereinen» 3a (Noah 27.11.2026): the Wochenrückblick lives at the end of Auswerten › Woche; ?w=<day> stays
  if (h === '#/flow/review' || h === '#/flow/review/') return { hash: `#/auswerten/woche${query ? `?${query}` : ''}`, spot: '', old: '#/flow/review' };
  if (h === '#/debrief/compare') return { hash: '#/debrief', spot: 'compare', old: '#/debrief/compare' };
  // «Der Tour-Pfad fällt weg» (Noah 27.12.2026 «2b»): the four phases stand on the tour page; an old link (or Favorit) with ?t=<id> opens that page, without an id the trips
  if (h === '#/trips/pfad' || h === '#/trips/pfad/') {
    const id = new URLSearchParams(query).get('t');
    return { hash: id ? `#/tour/${encodeURIComponent(`t:${id}`)}` : '#/trips', spot: '', old: '#/trips/pfad' };
  }
  // v0.78.0 «Fünf Orte» 2 (Noah O2.6a): #/care was Bike care; it is Velos › Pflege now.
  if (h === '#/care') {
    const q = new URLSearchParams(query);
    q.delete('tab');
    const rest = q.toString();
    return { hash: `#/bikes?tab=care${rest ? `&${rest}` : ''}`, spot: '', old: '#/care' };
  }
  // S5 (Noah 22.11.2026 «a»): «Haken ausgewertet» is part of the Sports year («Haken und Rhythmus»); only the answers stay at #/flow/auswertung?what=answers
  if (/^#\/flow\/auswertung\/?$/.test(h)) {
    const q = new URLSearchParams(query);
    if (!q.has('q') && q.get('what') !== 'answers') {
      const act = q.get('act');
      return { hash: `#/auswerten/sportjahr${act ? `?act=${encodeURIComponent(act)}` : ''}`, spot: '', old: '#/flow/auswertung' };
    }
  }
  // WG «Wi gaht's?»: any other #/check address leads there (quietly)
  if (!CHECK_PAGES.includes(h) && /^#\/check(\/|$)/.test(h)) return { hash: '#/me/abfragen', spot: '', old: null };
  return null;
}

/**
 * «Neue Ordnung» V4a (Noah 21.11.2026 «1a 2a»): «Auswerten» is a place of its own in the bar and the sidebar (before, on a phone it
 * shared the slot of Aktiv; Aktiv itself is part of «Woche» now). It collects what you look at (form, body values, rides,
 * ticks evaluated, «Wi gaht's?», insights …).
 */
export const ANALYSIS = { key: 'analysis', href: '#/auswerten', label: 'Analysis|place', letter: 'a' };
/**
 * Wetter-Ausbau W1 (Noah 22.11.2026 «a»): «Wetter» is a place of its own in the sidebar of a computer (g e). The bar of a phone keeps its
 * five places: there the weather is reached from the line «Wetter heute» on Heute, from the tour page, from the search and from «Alle Orte».
 * Before: the page stood under Touren without a row of its own.
 */
export const WEATHER = { key: 'weather', href: '#/wetter', label: 'Weather|place', letter: 'e' };
/**
 * «Menü-Lücken» (Noah «5b» 01.01.2027, `docs/decisions/menue-luecken.md`): «Kursblick» (g k) and «Hören» (g o) are places of their own in the sidebar of a computer,
 * like «Wetter»: before, they stood only in the list «Weitere Orte» under Ich (16 and 6 pages, two taps away). The bar of a phone keeps its five places;
 * there the Menu window lists both (`MENU_MORE`), and the menu button lights on their pages (`menuHere`).
 */
export const KURSE = { key: 'kurse', href: '#/kurse', label: 'Kursblick', letter: 'k' };
export const HOEREN = { key: 'hoeren', href: '#/hoeren', label: 'Listen|place', letter: 'o' };
/**
 * v0.76.0 «Fünf Orte» 1 (Noah 10.10.2026, all a): five places, the same on every page and in this
 * order (bottom bar on a phone, sidebar on a computer). Labels are English keys for t(); key: the
 * letter after «g» on a keyboard (g h = Today). colour: the place's light tint (app.css --pc-*).
 * Before: four places (v0.23.0, AP07); «Im Flow» was reached from Today and the menu «More».
 */
export const PLACES = [
  { key: 'today', href: '#/', label: 'Today|place', letter: 'h' },
  // «Neue Ordnung» V4a (Noah 21.11.2026 «1a 2a»): «Planen» and «Aktiv» are one place, «Woche» (tabs Woche, Training, Notizen, Alltag).
  // Before: Planen (the week, appointments, notes) and Aktiv (tick off, sports, training) were two places.
  { key: 'week', href: '#/week', label: 'Plan|place', letter: 'w' },
  // v0.46.1 (Noah): «Touren» opens the overview of all trips, no longer the last trip at Packen.
  { key: 'trips', href: '#/trips', label: 'Trips|place', letter: 't' },
  // «Neue Ordnung» V5 (Noah 21.11.2026 «Velos und Material: ein Bereich mit Reitern»): Velos, Material and Ausrüstung are one place with four tabs
  // (Velos, Pflege, Material, Sets) and chips under them. Before: three places (Velos, Material in the sidebar, Ausrüstung a tab of Material) and a switch on a phone.
  { key: 'bikes', href: '#/bikes', label: 'Bikes and gear|place', bar: 'Bikes and gear|place', letter: 'v' },
  ANALYSIS,
  WEATHER,
  KURSE,
  HOEREN,
  // «Quick Links» (Noah 28.10.2026 «3a»): your pins; not in the bar or the sidebar any more (V4a), the page stays at #/quick (g q) until V6 «Abkürzungen»
  { key: 'quick', href: '#/quick', label: 'Quick Links|place', bar: 'Quick Links|place', letter: 'q' },
];

/**
 * «Ausrüstung» (mockup AU1, Noah 15.10.2026) was a place of its own; since V5 (Noah 21.11.2026) it is the chip «Hauptausrüstung» of the tab Material.
 * `EQUIPMENT` stays as a name only (ALL_PLACES), so an old address or a saved path still finds a name.
 */
export const EQUIPMENT = { key: 'equipment', href: '#/equipment', label: 'Equipment|place', shares: 'bikes' };
/** Every place, also the ones that have no slot of their own (for names and colours). */
export const ALL_PLACES = [...PLACES, EQUIPMENT];
/**
 * «Neue Ordnung» (Noah 21.11.2026): the sidebar has five places (plus «Ich» as a card below): Heute, Woche, Touren, Velos und Material, Auswerten.
 * Quick Links stands under Heute (sidePlaceOf).
 */
export const SIDE_PLACES = PLACES.filter((p) => p.key !== 'quick');
/** The row of the sidebar that is lit for a place: Quick Links → Heute. */
export const sidePlaceOf = (place) => (place === 'quick' ? 'today' : place);
/** The place whose slot in the bottom bar a place uses (Ausrüstung → Velos und Material). */
export const barPlace = (place) => (place === EQUIPMENT.key ? 'bikes' : place);
/** The places in the bottom bar of a phone: five (Heute, Woche, Touren, Velos und Material, Auswerten). */
export const BAR_PLACES = PLACES.filter((p) => p.key !== 'quick' && p.key !== 'weather' && p.key !== 'kurse' && p.key !== 'hoeren');

/** Gesamttest 20.10.2026 B3: Touren › Fahrten, the Strava activities (the page Trips.svelte shows them on their own). */
export const RIDES_HREF = '#/trips/rides';
export function isRidesHash(h = '') {
  return /^#\/trips\/rides(\/|\?|$)/.test(h || '');
}

/**
 * v0.76.0 «Fünf Orte» 1: the pages under each place (sidebar on a computer). Only what is built
 * shows (Noah O2.1a: Neuland, Heft and the rest come with their package). v0.78.0: they are the tabs
 * on top of each place too (nav/PlaceTabs), at most four. match: the addresses that count as this entry.
 */
/**
 * The pages of Planen (the old eleven tabs). Since «Ganze App neu denken» Schritt 11 they are the chips under the three tabs of Planen
 * (PLACE_TABS.week); every address and every `match` is unchanged.
 */
const WEEK_PAGES = {
  // UI-Ziele #6 (Noah 20.10.2026 «freigabe», 4a): «Ich» keeps data, settings and help; what you plan moved here.
  // Woche planen and Ferien are one tap from the week (its buttons), so «Woche» covers all of #/week.
  // «Menü klarer» (Noah «1-5a» 07.12.2026): Woche › Übersicht › Diese Woche, no more three «Woche» in a row
  week: { label: 'This week|tab', href: '#/week', match: (h) => /^#\/week(\/|\?|$)/.test(h) },
  // «Mein Tag» (Noah 23.11.2026): the day of the week as a timeline; its own chip next to Woche
  day: { label: 'My day|tab', href: '#/day', match: (h) => /^#\/day(\/|\?|$)/.test(h) },
  // «Alltag sichtbar» (Noah 24.10.2026 «1a 2b 3a 4 nein 5b»): Merken with birthdays and plants
  remember: { label: 'Remember|tab', href: '#/calendar', match: (h) => h.startsWith('#/calendar') },
  agenda: { label: 'Appointments|tab', href: '#/me/agenda', match: (h) => h.startsWith('#/me/agenda') },
  notes: { label: 'Notes|tab', href: '#/notes', match: (h) => h.startsWith('#/notes') },
  // «Tagebuch» (Noah 20.10.2026): what you write about your day sits next to the notes
  tagebuch: { label: 'Diary|tab', href: '#/tagebuch', match: (h) => h.startsWith('#/tagebuch') },
  inbox: { label: 'Inbox|tab', href: '#/inbox', match: (h) => h.startsWith('#/inbox') || h.startsWith('#/me/mail') },
  mail: { label: 'Mail|tab', href: '#/me/mail', match: (h) => h.startsWith('#/me/mail') },
  compass: { label: 'Compass|tab', href: '#/me/compass', match: (h) => h.startsWith('#/me/compass') },
  alltag: { label: 'Everyday|tab', href: '#/me/alltag', match: (h) => h.startsWith('#/me/alltag') },
  frei: { label: 'Free time|tab', href: '#/me/frei', match: (h) => h.startsWith('#/me/frei') },
  // «Impulse» (Noah 21.11.2026 «2a»): the page is one of the eight of Freie Zeit; its old address #/flow/impulse stays
  impulse: { label: 'Impulses', href: '#/flow/impulse', match: (h) => /^#\/flow\/impulse(\/|\?|$)/.test(h) },
  // «Alles finden 2» (Noah 22.10.2026 «4a»): your links and ideas left Ich; they are things you plan with
  links: { label: 'Tools and links', href: '#/me/links', match: (h) => h.startsWith('#/me/links') },
};

/**
 * «Neue Ordnung» V4a (Noah 21.11.2026): the pages of the old place «Aktiv» are chips of the tab «Training» of «Woche»; every address and
 * every `match` is unchanged. What you look at (the LOOK_FLOW addresses) stays in Auswerten.
 */
const FLOW_PAGES = {
  // «Alle Aktivitäten» (`#/flow/alle`, Noah 01.01.2027 «diese seite hat keinen ort im menü»): the strip «Woche | Aktivitäten | Analysen» of this page is a view of Training, so the tab and the chip «Training» stay lit there, like on `?view=ana`; «Geschafft» (`#/flow/geschafft`, the page of one done entry, like a ride under Training) is the same case
  training: { label: 'Training|tab', href: '#/flow/training', match: (h) => /^#\/flow\/(training|trainingsplan|plans|alle|geschafft)(\/|\?|$)/.test(h) },
  // the old start of Aktiv: tick off, this week, the rings; the week page and the Wochenrückblick open from it
  flowhome: { label: 'Tick off today', href: '#/flow', match: (h) => /^#\/flow(\/week|\/review)?\/?$/.test(h.split('?')[0]) },
  // «Ziele im Blick» (Noah 05.12.2026 «1c 2c»): the overview over all goals, a chip of the tab «Training» (a fifth tab would push «Alltag» under «Mehr» on the phone)
  ziele: { label: 'Goals|tab', href: '#/flow/ziele', match: (h) => /^#\/flow\/ziele(\/|\?|$)/.test(h) },
  wochenplan: { label: 'Weekly plan', href: '#/flow/wochenplan', match: (h) => /^#\/flow\/wochenplan(\/|\?|$)/.test(h) },
  // Noah «4a» (Runde 2): «Ziele», «Aktivität» and «Sportarten» are one list; every sport has its page. Meditation is a sport too (Runde 3 «1b»).
  // «Neue Ordnung» V4b2 (Noah 21.11.2026 «V4 ok», Meditation nach «Alltag»): the Meditation pages are a chip of «Alltag»; the other sports stay here
  sports: { label: 'My sports|tab', href: '#/flow/sports', match: (h) => /^#\/flow\/(sports?|goals|edit|new|activity|bags)(\/|\?|$)/.test(h) || /^#\/flow\/act\/(?!meditation(\/|\?|$))/.test(h) },
  meditation: { label: 'Meditation', href: '#/flow/act/meditation', match: (h) => /^#\/flow\/act\/meditation(\/|\?|$)/.test(h) },
  // Runde 3 «2a»: «Erholung» (the ring, the list to tick)
  rest: { label: 'Recovery|tab', href: '#/flow/rest', match: (h) => /^#\/(flow\/rest|routine)(\/|\?|$)/.test(h) },
};

/** The assistant opened from «Fragen» (`#/assistent?von=fragen`, «Eigene Frage stellen») stays in Auswerten under the chip «Fragen». */
const FROM_FRAGEN = /^#\/assistent\?(?:[^#]*&)?von=fragen(?:&|$)/;

/**
 * The pages of Auswerten (the old eighteen tabs). Since «Ganze App neu denken» Schritt 12 they are the chips under the five tabs of
 * Auswerten (PLACE_TABS.analysis), sorted by the question you ask; every address and every `match` is unchanged.
 * The order inside a tab matters for `subOf`: the first page whose `match` fits wins («Fragen» before «Overview»).
 */
const ANALYSIS_PAGES = {
  // «Fragen» (Plan 4a, Noah 08.11.2026 «D b»): the first tab; it stands before «Overview», whose address also starts with #/auswerten
  fragen: { label: 'Questions|tab', href: '#/auswerten/fragen', match: (h) => /^#\/auswerten\/fragen(\/|\?|$)/.test(h) || FROM_FRAGEN.test(h) },
  // «Auswerten neu» (Noah 24.11.2026 «1b 2a 3b 4a 5a»): «Heute» is the new start at #/auswerten; the old overview moved, unchanged, to #/auswerten/uebersicht
  heute: { label: 'Status|tab', href: '#/auswerten', match: (h) => /^#\/auswerten(\?|$)/.test(h) },
  // «Auswerten neu» Teil 2: «Woche» (what you did and how you recovered, per week, month or year) is the first chip of the tab «Woche»
  woche: { label: 'Week in review', href: '#/auswerten/woche', match: (h) => /^#\/auswerten\/woche(\/|\?|$)/.test(h) || /^#\/flow\/review\/(obs|alle|tile)(\?|$)/.test(h) }, // Beobachtung and Wochen-Detail light the same chip (Noah «3a» 09.12.2026)
  // «Auswerten neu» Teil 3: «Verlauf» (your values over time, your normal over the years, what your data shows) is the first chip of the tab «Verlauf»
  verlauf: { label: 'Course|tab', href: '#/auswerten/verlauf', match: (h) => /^#\/auswerten\/verlauf(\/|\?|$)/.test(h) },
  start: { label: 'Overview|tab', href: '#/auswerten/uebersicht', match: (h) => /^#\/auswerten\/(?!analyse|woche|verlauf|fragen|quellen|sportjahr|fortschritt)/.test(h) },
  // «Mein Fortschritt» (Noah «1a» 21.12.2026): the second chip of «Verlauf»
  fortschritt: { label: 'Progress|tab', href: '#/auswerten/fortschritt', match: (h) => /^#\/auswerten\/fortschritt(\/|\?|$)/.test(h) },
  // «Umzüge» (Noah «3a» 13.12.2026, thread «Bereich Auswerten verbessern»): the Sports year is a chip of the Wochenblick, the data sources one of Stand
  // (before they had no chip and their path said «Übersicht»); a sport of the Sports year (#/auswerten/sportjahr/<id>) lights the same chip
  sportjahr: { label: 'Sports year', href: '#/auswerten/sportjahr', match: (h) => /^#\/auswerten\/sportjahr(\/|\?|$)/.test(h) },
  quellen: { label: 'Data sources|tab', href: '#/auswerten/quellen', match: (h) => /^#\/auswerten\/quellen(\/|\?|$)/.test(h) },
  // Analyse PR 1 (Noah 27.10.2026 «1a»): every value as a tile, also behind «Mehr» on Heute
  // `solo`: the page has its own row of parts (Analyse: Übersicht, Diagramm …), so the row of sister pages is not shown above it: one row, not two (Noah «Ja, eine Ebene» 06.12.2026)
  analyse: { label: 'Analyse|page', href: '#/auswerten/analyse', match: (h) => /^#\/auswerten\/analyse(\/|\?|$)/.test(h), solo: (h) => !/^#\/auswerten\/analyse\/[^?#]/.test(h) },
  form: { label: 'Form|tab', href: '#/flow/form', match: (h) => /^#\/flow\/form(\/|\?|$)/.test(h) },
  body: { label: 'Body values', href: '#/flow/stats/hr', match: (h) => /^#\/flow\/stats(\/|\?|$)/.test(h) },
  // Gesamttest 20.10.2026 B3: the Strava activities, tab «Fahrten»; same address
  rides: { label: 'Strava rides|tab', href: RIDES_HREF, match: (h) => isRidesHash(h) },
  // S5: «Haken ausgewertet» moved into the Sports year; what stays here are the answers of the check questions with a number
  ticks: { label: 'Answers evaluated|tab', href: '#/flow/auswertung?what=answers', match: (h) => /^#\/flow\/auswertung(\/|\?|$)/.test(h) },
  // UI-Ziele #6: the answers of «Wi gaht's?» with the history, what does you good and the weight
  history: { label: 'How you are|tab', href: '#/me/abfragen', match: (h) => h.startsWith('#/me/history') || h.startsWith('#/me/abfragen') || h.startsWith('#/me/analysis') },
  wohl: { label: 'Good for me|tab', href: '#/me/wohl', match: (h) => h.startsWith('#/me/wohl') },
  // Datenfluss Schritt 3: what the app has worked out about you, each line with «Fits» / «Does not fit»
  weiss: { label: 'What the app knows|tab', href: '#/me/weiss', match: (h) => h.startsWith('#/me/weiss') },
  idealwoche: { label: 'My ideal week|tab', href: '#/me/idealwoche', match: (h) => h.startsWith('#/me/idealwoche') },
  // Runde 3 «3b»: the ideas for your balance stand here; the page Impulse moved to Planen › Alltag (Noah 21.11.2026 «2a»)
  ideen: { label: 'Ideas', href: '#/flow/ideen', match: (h) => /^#\/flow\/ideen(\/|\?|$)/.test(h) },
  // N1: Erkenntnisse (resting pulse, sleep and rides together)
  insights: { label: 'Insights|tab', href: '#/me/insights', match: (h) => h.startsWith('#/me/insights') },
  weight: { label: 'Weight|tab', href: '#/me/weight', match: (h) => h.startsWith('#/me/weight') },
  // «Meilensteine als Belohnung» (Noah 22.10.2026): the overview of all milestones and the trophies are for looking
  milestones: { label: 'Reached|tab', href: '#/flow/milestones', match: (h) => /^#\/flow\/(milestones|trophies)(\/|\?|$)/.test(h) },
  // «Sitemap» (Noah 24.11.2026, K4): the challenges with a daily goal stand next to the milestones they count for; the address is unchanged
  challenges: { label: 'Challenges|page', href: '#/flow/challenges', match: (h) => /^#\/flow\/challenges(\/|\?|$)/.test(h) },
  // «Aktiv und Auswerten» 3a (Noah 03.11.2026): Heatmap, Neuland, Gelernt and Jahr are for looking back, so they stand
  // in Auswerten; their addresses stay, and Touren › Rückblick still has its buttons to them
  heatmap: { label: 'Heatmap', href: '#/heatmap', match: (h) => h.startsWith('#/heatmap') },
  neuland: { label: 'New ground', href: '#/neuland', match: (h) => h.startsWith('#/neuland') },
  // «Auswerten aufräumen» (Noah 07.11.2026 «4a»): the summit book is a tab here; the six link cards of the start are gone
  gipfel: { label: 'Summit book', href: '#/flow/gipfelbuch', match: (h) => /^#\/flow\/gipfelbuch(\/|\?|$)/.test(h) },
  learned: { label: 'Learned|review', href: '#/gelernt', match: (h) => h.startsWith('#/gelernt') },
  // «Mein Jahr» (Noah «1-5a» 01.01.2027): the bike year looked back on with offers for the goals of the next year; «Year» next to it is the picture story
  myyear: { label: 'My year|jahr', href: '#/flow/jahr', match: (h) => /^#\/flow\/jahr(\/|\?|$)/.test(h) },
  year: { label: 'Year|tab', href: '#/jahr', match: (h) => /^#\/jahr(\/|\?|$)/.test(h) },
};

/**
 * The pages of «Velos und Material» (V5): the old tabs of Velos (`#/bikes?tab=…`) and of Material. They are the chips under the four tabs of PLACE_TABS.bikes;
 * every address and every `match` is as it was.
 */
const BIKE_PAGES = {
  overview: { label: 'Overview|tab', href: '#/bikes', match: (h) => h.startsWith('#/bikes') && !/[?&]tab=(care|shop|compare|rig)/.test(h) },
  care: { label: 'Care|tab', href: '#/bikes?tab=care', match: (h) => h.startsWith('#/care') || (h.startsWith('#/bikes') && /[?&]tab=care/.test(h)) },
  shop: { label: 'Workshop|tab', href: '#/bikes?tab=shop', match: (h) => h.startsWith('#/bikes') && /[?&]tab=shop/.test(h) },
  fit: { label: 'Equipment|tab', href: '#/bikes?tab=compare', match: (h) => h.startsWith('#/bikes') && /[?&]tab=compare/.test(h) },
  // UC3 (Noah 14.10.2026 «1-5a»): «Setup», your setup per bike and the ideas of others
  rig: { label: 'My setup|tab', href: '#/bikes?tab=rig', match: (h) => h.startsWith('#/bikes') && /[?&]tab=rig/.test(h) },
  all: { label: 'All|gear', href: '#/gear', match: (h) => (h.startsWith('#/gear') && !/[?&]view=wish\b/.test(h) && !/^#\/gear\/(supplies|lend)/.test(h)) || h.startsWith('#/favorites') },
  clothes: { label: 'Clothes|tab', href: '#/wardrobe', match: (h) => h.startsWith('#/wardrobe') },
  blocks: { label: 'Blocks|tab', href: '#/blocks', match: (h) => h.startsWith('#/blocks') && !AUTOMATIK.test(h) },
  // «Packvorlagen auffindbar» Schritt 5 (Noah «Ja, so umsetzen» 19.12.2026): the rules of the blocks (when a block comes by itself) have their own chip
  auto: { label: 'Automatic|tab', href: '#/blocks/automatik', match: (h) => AUTOMATIK.test(h) },
  // «Rennsetups» und «Bestes Material» (Noah «1a 2a» 01.01.2027): two more chips of the tab «Vorlagen»
  rennsetups: { label: 'Race setups', href: '#/rennsetups', match: (h) => /^#\/rennsetups(\/|\?|$)/.test(h) },
  bestes: { label: 'Best gear', href: '#/bestes-material', match: (h) => /^#\/bestes-material(\/|\?|$)/.test(h) },
  // v0.78.0 «Fünf Orte» 2 (Noah O2.5a): «Einkauf» shows today's list (the wishlist)
  wish: { label: 'Shopping|tab', href: '#/gear?view=wish', match: (h) => h.startsWith('#/gear') && /[?&]view=wish\b/.test(h) },
  // «Alles finden 2» (Noah 22.10.2026 «5a»): Vorrat and Ausgeliehen were only in the search
  supplies: { label: 'Supplies', href: '#/gear/supplies', match: (h) => h.startsWith('#/gear/supplies') },
  lend: { label: 'Lent out', href: '#/gear/lend', match: (h) => h.startsWith('#/gear/lend') },
  // «Material und Packen: wer heisst wie?» (Noah 01.12.2026 «1a»): the chip «Sets» is gone; the main equipment (Ski, Felle, LVS) is a chip of Material
  sets: { label: 'Main equipment', href: '#/equipment', match: (h) => h.startsWith('#/equipment') },
  // «Mitnehmen» (Noah 01.12.2026 «2a 3a»): the templates are a chip here too; the same page, opened with `?von=mitnehmen` so that this tab stays lit
  templates: { label: 'Templates', href: '#/pack/templates?von=mitnehmen', match: (h) => FROM_MITNEHMEN.test(h) },
  // «Packvorlagen auffindbar» Schritt 4 (Noah «1a» 18.12.2026): «Taschen» is the third chip of the tab «Vorlagen» and leads to «Mein Setup» (the bag setups per bike);
  // that page stays under «Meine Velos» (tests setup-rig, taschen-setups), so this chip is never lit
  bags: { label: 'Bags', href: '#/bikes?tab=rig', match: () => false },
};

/** «Automatik»: the same page as Bausteine, showing the rules instead of the blocks (`Blocks.svelte`, prop `hash`). */
export const AUTOMATIK = /^#\/blocks\/automatik(?:[?/]|$)/;

/**
 * The page of the templates opened from «Mitnehmen» (`#/pack/templates?von=mitnehmen`) stays in Velos und Material under the chip «Vorlagen».
 * Impeccable Vorlagen 01.01.2027: one template (`#/pack/templates/<id>?von=mitnehmen`) and «New template» carry the wish along, so the place does not jump to Touren.
 */
export const FROM_MITNEHMEN = /^#\/pack\/templates(?:\/[^?#]*)?\?(?:[^#]*&)?von=mitnehmen(?:&|$)/;

/**
 * The ski side of the suggestions (`#/trips/vorschlaege/ski` and the page of one ski route, `…/sk-<n>`). Klicktest B6 (Noah 18.12.2026) put it under the tab
 * «Ski tours»; since 02.01.2027 (Noah «b») it lies under «Adventures › Suggestions» like the bike side, and the tab «Ski tours» keeps only the tour preparation.
 */
export const SKI_SUGGESTIONS = /^#\/trips\/vorschlaege\/(?:ski(?:[/?]|$)|sk-)/;

// «Abenteuer» (Noah 29.11.2026): the chips under the tab «Abenteuer» of Touren; «Träume» keeps its addresses (Tourenvorschläge and Neue Gemeinden are pages of it)
const ADVENTURE_PAGES = {
  erlebt: { label: 'Lived|tab', href: '#/trips/abenteuer', match: (h) => h.startsWith('#/trips/abenteuer') && !h.startsWith('#/trips/abenteuer/naechstes') },
  // «Träume und Wünsche» (Noah «1a» 30.12.2026): one chip for the dream tours and the overview; the row «Alle · Träume · Wunschliste · Ideen» is on both pages
  dreams: { label: 'Dreams and wishes|tab', href: '#/trips/dreams', match: (h) => h.startsWith('#/trips/dreams') || h.startsWith('#/me/ideen') },
  // «Vorschläge» (Noah 20.12.2026 «Eigener Eintrag»): the bike side of the tour suggestions has its own entry instead of lighting «Träume»; the ski side lies in the same entry since 02.01.2027
  // «Vorschläge unter einem Dach» (Noah «1-5a» 02.01.2027, Frage 2a, `docs/decisions/vorschlaege-ein-dach.md`): «Für heute» (the old «Als Nächstes») and «Neues» (Neue Gemeinden) are switches of this area,
  // so they light this chip; their addresses stay. The ski side too (Noah «b» 02.01.2027, replaces Klicktest B6): the tab «Skitouren» keeps only the tour preparation.
  vorschlaege: { label: 'Suggestions|tab', href: '#/trips/vorschlaege', match: (h) => inBereich(h) },
};

// «Touren neu ordnen» (Noah «3» 12.12.2026, «2a 3a 4a»; `docs/decisions/touren-fahrten.md`): the tab «Rückblick» is «Fahrten» with the views Fahrten (the
// list and the debriefs), Chronik and Hochladen, and «Mehr» for the rare pages (Tempo, Pässe, Sammel-Wand, Tourenpass, Fahrtechnik …). Every address stays.
const MORE_FAHRTEN = ['pace', 'paesse', 'sammlung', 'tourenpass', 'technik', 'freude', 'learnings', 'mehr'];
const isMoreFahrten = (h) => new RegExp(`^#/debrief/(${MORE_FAHRTEN.join('|')})(/|\\?|$)`).test(h);
const FAHRTEN_PAGES = {
  fahrten: { label: 'Rides|trips', href: '#/debrief', match: (h) => (h.startsWith('#/debrief') && !h.startsWith('#/debrief/ride') && !isMoreFahrten(h)) || h.startsWith('#/pack/past') },
  chronik: { label: 'Chronicle', href: '#/chronik', match: (h) => h.startsWith('#/chronik') },
  hochladen: { label: 'Upload ride', href: '#/debrief/ride', match: (h) => h.startsWith('#/debrief/ride') },
  mehr: { label: 'More|trips', href: '#/debrief/mehr', match: (h) => isMoreFahrten(h) },
};

/** A tab that holds several pages: its address is the first page's, it matches every page's address, and `subs` are the pages as chips. */
function tabWithSubs({ key, label, subs, chips = true, home, quiet = [] }, pages) {
  const list = subs.map((k) => ({ key: k, ...pages[k] }));
  // quiet (Noah «3a» 13.12.2026): pages that belong to the tab (it is lit there) but have no chip of their own, like the Overview of Auswerten
  const still = quiet.map((k) => ({ key: k, ...pages[k] }));
  // chips: false (Velos aufräumen, Noah 23.11.2026): the pages still belong to the tab (path line, addresses), but no row of chips shows them
  return { key, label, href: (home ? list.find((x) => x.key === home) : list[0]).href, match: (h) => list.some((x) => x.match(h)) || still.some((x) => x.match(h)), subs: list, chips };
}

/**
 * «Eine Ebene» (Noah 06.12.2026 «ja» zu «Chips und Reiter in Auswerten auf eine Ebene?»): in these places a computer shows the pages of the lit tab
 * nested under it in the sidebar and no row of chips on top, so there is one list of pages, not two. A phone keeps tab bar and chips.
 */
export const ONE_LEVEL = new Set(['analysis', 'week', 'bikes', 'trips']);
/**
 * «Touren: fünf Seiten und Mehr» (Noah «1-5a» 07.12.2026, Navigation Punkt 2): on a computer the sidebar of these places shows
 * the everyday tabs and puts the rare ones behind one row «Mehr (n)»; the row opens them in place. The lit tab is never hidden.
 * Nothing moves on a phone (its own «Mehr» window) and no address changes.
 */
export const SIDE_RARE = { trips: ['templates', 'inspiration', 'travel', 'tools'] };

/** The chip of a tab that holds several pages (its `subs`) an address belongs to: { key, … } or null. */
export function subOf(place, hash = '') {
  const h = hash || '#/';
  const tab = (PLACE_TABS[place] ?? []).find((x) => x.match(h));
  return tab?.subs?.find((x) => x.match(h)) ?? null;
}

export const PLACE_TABS = {
  today: [],
  quick: [],
  // «Woche planen» WP1–WP3: the week, the Sunday planning and the holidays
  // «Ganze App neu denken» Schritt 11 (Noah 18.11.2026): Planen has three tabs, Woche, Notizen and Alltag. Every page of the old
  // eleven is still there at its address: it is a chip under its tab (`subs`, PlaceTabs.svelte), no longer a tab of its own.
  week: [
    { key: 'week', label: 'Overview|tab', subs: ['week', 'day', 'agenda'] },
    // Rahmen-Chips (Noah 24.11.2026 «1-5a»): «Tick off today» is the first chip, the tab still opens on «Training»
    { key: 'training', label: 'Training|tab', subs: ['flowhome', 'training', 'ziele', 'wochenplan', 'sports', 'rest'], home: 'training' },
    // «Vereinfachen» 3 (Noah 01.12.2026 «1-9»): the Inbox is the one door for writing something down, so it is the first chip and where the tab opens; Mail is a line in the Inbox, no chip (its address stays)
    { key: 'notes', label: 'Notes|tab', subs: ['inbox', 'notes', 'remember', 'tagebuch'] },
    { key: 'alltag', label: 'Everyday|tab', subs: ['alltag', 'meditation', 'frei', 'impulse', 'compass', 'links'] },
  ].map((x) => tabWithSubs(x, { ...WEEK_PAGES, ...FLOW_PAGES })),
  trips: [
    { key: 'overview', label: 'Overview|tab', href: '#/trips', match: (h) => h.startsWith('#/trips') && !h.startsWith('#/trips/dreams') && !h.startsWith('#/trips/abenteuer') && !h.startsWith('#/trips/vorschlaege') && !h.startsWith('#/trips/gemeinden') && !h.startsWith('#/trips/weg') && !h.startsWith('#/trips/fuel') && !h.startsWith('#/trips/compare') && !isRidesHash(h) }, // Impeccable 20.10.2026: Verpflegung is a page of a tour, not the overview
    // Paket N (Noah 19.10.2026 «1a»): dream tours with their season, races as event tours.
    // «Träume und Neuland» (Noah 27.10.2026 «1-5 a»): Träume stands second, right after the overview
    // «Abenteuer» (Noah 29.11.2026 «1b 2b 3b 4a, alles als 1 Paket»): the tab «Träume» is «Abenteuer» now; the key stays, Träume is its third chip with every old address
    tabWithSubs({ key: 'dreams', label: 'Adventures|tab', subs: ['erlebt', 'vorschlaege', 'dreams'] }, ADVENTURE_PAGES),
    // «Sitemap» Touren (Noah 24.11.2026 «K1-K9»): Rennen is the third tab (a place of its own since Paket U, it had only a link on the overview); Vorlagen goes to «Mehr»
    { key: 'races', label: 'Races', href: '#/race', match: (h) => h === '#/race' || h.startsWith('#/race/') || h.startsWith('#/race?') || h === '#/racecheck' || h.startsWith('#/racecheck/') || h.startsWith('#/racecheck?') },
    // «Touren neu ordnen» (Noah «4a» 12.12.2026): five tabs side by side on a phone as on a computer, Skitouren before Fahrten
    { key: 'ski', label: 'Ski tours', href: '#/ski', match: (h) => h === '#/ski' || h.startsWith('#/ski/') || h.startsWith('#/ski?') || h === '#/mountain' || h.startsWith('#/mountain/') },
    tabWithSubs({ key: 'lookback', label: 'Rides|trips', subs: ['fahrten', 'chronik', 'hochladen', 'mehr'] }, FAHRTEN_PAGES),
    // «Ganze App neu denken» Schritt 10 (Z3, Noah 18.11.2026): Inspiration is no place of its own, it is a tab of Touren after «Rückblick»
    // (the first four tabs stay as they were: one more tap to the Rückblick pages breaks tests/e2e/tippzahl.spec.js)
    { key: 'templates', label: 'Templates', href: '#/pack/templates', match: (h) => h.startsWith('#/pack/templates') },
    { key: 'inspiration', label: 'Inspiration', href: '#/inspiration', match: (h) => h.startsWith('#/inspiration') },
    // v0.97.0 «Skitouren» (Noah 11.10.2026, 1: Touren › Skitouren): next tour, backpack check, start check, care
    // «Alles finden 2» (Noah 22.10.2026 «4a 5a»): the travel links had no button, the toolbox left Ich
    { key: 'travel', label: 'Travel links', href: '#/travel', match: (h) => h.startsWith('#/travel') },
    { key: 'tools', label: 'Toolbox', href: '#/me/tools', match: (h) => h.startsWith('#/me/tools') },
  ],
  // «Neue Ordnung» V5 (Noah 21.11.2026): Velos und Material has four tabs, Velos, Pflege, Material and Sets. Every page of the old three places is
  // still there at its address: it is a chip under its tab (`subs`). The first four lines of BIKE_PAGES are the old tabs of Velos.
  bikes: [
    // Velos aufräumen (Noah 23.11.2026): no chips under «Velos» (Übersicht, Teile, Mein Setup were a second row of navigation); Teile and Mein Setup are rows of the page
    { key: 'bikes', label: 'My bikes|tab', subs: ['overview', 'fit', 'rig'], chips: false },
    { key: 'care', label: 'Care|tab', subs: ['care', 'shop'] },
    { key: 'gear', label: 'Gear|place', subs: ['all', 'clothes', 'wish', 'supplies', 'lend', 'sets'] },
    // «Material und Packen: wer heisst wie?» (Noah 01.12.2026 «1a 2a»): «Was besitze ich?» is Material, «Was nehme ich mit?» is Mitnehmen (the key stays `sets`); «Packvorlagen auffindbar» (Noah «1a» 18.12.2026): the tab is called «Vorlagen» now, with the chips Vorlagen, Bausteine and Taschen
    { key: 'sets', label: 'Templates|tab', subs: ['templates', 'rennsetups', 'blocks', 'bestes', 'auto', 'bags'] },
  ].map((x) => tabWithSubs(x, BIKE_PAGES)),
  // «Aktiv neu»: what you look at. The start takes the form card, Strava and «Wi gaht's?» from the old Aktiv.
  analysis: [
    // «Bereich Auswerten verbessern» (Noah «1-5a» 13.12.2026): five tabs sorted by the question. Stand: today, the questions and where the numbers come from;
    // the Overview left the chips (3a) and stays reachable from a line on Stand
    { key: 'start', label: 'Status|tab', subs: ['heute', 'fragen', 'quellen'], quiet: ['start'] },
    // «Vereinfachen» 2 (Noah 01.12.2026, «1-9»): «Reached» is a tab of its own; what you achieved (milestones, challenges, summit book, new ground, year, heatmap) no longer hides under «Week»
    { key: 'rides', label: 'Week in review', subs: ['woche', 'sportjahr', 'rides'] },
    { key: 'verlauf', label: 'Course|tab', subs: ['verlauf', 'fortschritt', 'form', 'body', 'weight', 'analyse'] },
    // «Gut tut» (Noah «2a» 13.12.2026): what does you good, the links in your data, what the app knows, the ideas, «Wi gaht's?» and the answers evaluated stand together
    { key: 'good', label: 'Good for you|tab', subs: ['wohl', 'idealwoche', 'insights', 'weiss', 'ideen', 'history', 'ticks'] },
    // «Erkenntnisse» (what the app learned from your tours) moved here from the Wochenblick (3a)
    { key: 'reached', label: 'Reached|tab', subs: ['milestones', 'challenges', 'gipfel', 'neuland', 'myyear', 'year', 'heatmap', 'learned'] },
  ].map((x) => tabWithSubs(x, ANALYSIS_PAGES)),
};

/** «Aktiv neu»: the addresses of #/flow that belong to Auswerten. */
const LOOK_FLOW = /^#\/flow\/(form|stats|auswertung|milestones|trophies|challenges|ideen|gipfelbuch|review|jahr)(\/|\?|$)/; // «jahr»: Mein Jahr (Noah «1-5a» 01.01.2027) is a chip of Erreicht; «review»: Beobachtung and Wochen-Detail sit under Auswerten › Wochenblick (Noah «3a» 09.12.2026)


/**
 * «Planen als verbindende Mitte» 2a (Noah 1.11.2026): the pages of a place with many tabs stand in groups in «Alle n».
 * A page that is in no group (a new one) lands in the last group. Places without groups show one plain list.
 * (Planen has three tabs since Schritt 11 and Auswerten five since Schritt 12: no place has groups now, the code stays for a place with many tabs.)
 */
export const TAB_GROUPS = {
};

/** The tabs split into the groups of a place ([{ label, items }]), keeping their order; null when the place has no groups. */
export function groupTabs(place, tabs) {
  const groups = TAB_GROUPS[place];
  if (!groups) return null;
  const out = groups.map((g) => ({ label: g.label, items: tabs.filter((x) => g.keys.includes(x.key)) }));
  const rest = tabs.filter((x) => !groups.some((g) => g.keys.includes(x.key)));
  out.at(-1).items.push(...rest);
  return out.filter((g) => g.items.length);
}

/** The entry of PLACE_TABS an address belongs to (its key), or null. */
export function tabOf(place, hash = '') {
  const h = hash || '#/';
  return (PLACE_TABS[place] ?? []).find((x) => x.match(h))?.key ?? null;
}

/**
 * Which place a page belongs to. 'me' (v0.76.0): «Ich» top right, with the Inbox, the notes, your
 * data and what the app can do.
 */
export function placeOf(page, hash = '') {
  if (page === 'home') return 'today';
  if (page === 'quick') return 'quick'; // «Quick Links» (Noah 28.10.2026)
  if (page === 'timer') return 'today'; // «Timer» (Z2): opened from its tile on Heute
  if (page === 'check') return 'today'; // Tages-Check (Noah 18.10.2026): pages of Heute
  if (page === 'routine') return 'week'; // Routine «Das tut mir gut» (D2): the tile on Heute leads here; «Aktiv und Auswerten» 5 (Noah 03.11.2026): the list stands under Aktiv › Erholung
  // «Aktiv neu» (Noah 22.10.2026): the pages to look at are under Auswerten, the same addresses
  if (page === 'flow') return LOOK_FLOW.test(hash || '') ? 'analysis' : 'week'; // V4a: Aktiv is part of Woche (tab Training)
  if (page === 'auswerten') return 'analysis';
  if (page === 'assistent' && FROM_FRAGEN.test(hash || '')) return 'analysis'; // «Eigene Frage stellen» (Noah 23.11.2026 «5a»): the place stays lit
  if (page === 'kurse') return 'kurse'; // «Menü-Lücken» (Noah «5b» 01.01.2027): a place of its own in the sidebar
  if (page === 'hoeren') return 'hoeren';
  if (page === 'wetter') return 'weather'; // Wetter-Ausbau W1 (Noah 22.11.2026 «a»): a place of its own
  // N1 + UI-Ziele #6 (Noah 20.10.2026): what you plan is Planen, what you look back on is Auswerten; Ich keeps data, settings, help
  if (['vorgaenge', 'notecontext', 'plantpass', 'week', 'day', 'agenda', 'calendar', 'notes', 'tagebuch', 'inbox', 'mail', 'compass', 'alltag', 'frei', 'impulse', 'weblinks'].includes(page)) return 'week';
  if (page === 'templates' && FROM_MITNEHMEN.test(hash || '')) return 'bikes'; // «Mitnehmen» (Noah 01.12.2026 «3a»): the templates under the tab «Mitnehmen»
  if (page === 'inspiration') return 'trips'; // Schritt 10 (Z3): a tab of Touren, next to the dreams
  if (page === 'tools') return 'trips'; // «Alles finden 2» (Noah 22.10.2026 «4a»): the toolbox is a tab of Touren
  if (['stravarides', 'insights', 'history', 'abfragen', 'analysis', 'quellen', 'sportjahr', 'sportrueckblick', 'fragen', 'fortschritt', 'wohl', 'idealwoche', 'weiss', 'weight', 'heatmap', 'neuland', 'gelernt', 'jahr'].includes(page)) return 'analysis'; // «Aktiv und Auswerten» 3a: the four pages of looking back
  if (['trips', 'dreams', 'wuensche', 'abenteuer', 'vorschlaege', 'gemeinden', 'weg', 'tourpfad', 'between', 'pack', 'templates', 'past', 'ride', 'debrief', 'rides', 'share', 'review', 'ski', 'mountain', 'quiz', 'chronik', 'spur', 'dabei', 'tour', 'travel', 'stopps', 'race', 'raceplan', 'live', 'groupride', 'fuel', 'compare'].includes(page)) return 'trips'; // wetter: Paket Y, the weather to plan rides (no own tab: Touren has its 5)
  if (page === 'gear' || page === 'supplies' || page === 'lend' || page === 'power' || page === 'gearimport' || page === 'favorites' || page === 'blocks' || page === 'blockcheck' || page === 'packcleanup' || page === 'wardrobe' || page === 'rennsetups' || page === 'bestes') return 'bikes'; // V5: Material is part of «Velos und Material» (tab Material)
  if (page === 'bikes' || page === 'care') return 'bikes';
  if (page === 'equipment') return 'bikes'; // 01.12.2026: the main equipment is a chip of the tab Material
  if (page === 'me' || page === 'aiprojects' || page === 'suchesettings' || page === 'tools' || page === 'weblinks' || page === 'hinweise' || page === 'compass' || page === 'next' || page === 'album' || page === 'freunde' || page === 'minitools' || page === 'ruhig' || page === 'selten' || page === 'wohl' || page === 'inbox' || page === 'features' || page === 'assistent' || page === 'offers' || page === 'privacy' || page === 'pros' || page === 'push' || page === 'look' || page === 'data' || page === 'logbuch' || page === 'trash' || page === 'docs' || page === 'docscan' || page === 'connections' || page === 'mail' || page === 'fitbit' || page === 'weight' || page === 'phone' || page === 'news' || page === 'checks' || page === 'abfragen' || page === 'history' || page === 'analysis' || page === 'handbook' || page === 'miniapps' || page === 'kurse' || page === 'inspiration' || page === 'hoeren' || page === 'lists' || page === 'pay' || page === 'invoices' || page === 'invoice' || page === 'bills' || page === 'shop' || page === 'shoporders' || page === 'werte' || page === 'regeln' || page === 'karte' || page === 'reminders' || page === 'calendar' || page === 'list') return 'me'; // Kalender: own place once Noah chose the 5 phone places (decision 11.10 1a)
  return null;
}

/* ---------- v0.78.0 «Fünf Orte» 2: the last tab of each place (Noah O2.2a) ---------- */
const TAB_KEY = 'nav.tab';

/** The tab of a place opened last on this device (an entry of PLACE_TABS), or null. */
export function lastTab(place) {
  try {
    const key = localStorage.getItem(`${TAB_KEY}.${place}`);
    return (PLACE_TABS[place] ?? []).find((x) => x.key === key) ?? null;
  } catch {
    return null;
  }
}

/**
 * Remember the tab of a place (the App calls it whenever a tab shows). With the address, a tab with chips also remembers its chip
 * (Reparatur Nachtlauf 20.12.2026): «Vorlagen» starts at Vorlagen (Noah «Ja, Vorlagen zuerst»), but who was on Bausteine comes back to Bausteine.
 */
export function keepTab(place, key, hash = '') {
  try {
    localStorage.setItem(`${TAB_KEY}.${place}`, key);
    const tab = (PLACE_TABS[place] ?? []).find((x) => x.key === key);
    const sub = hash && tab?.subs && tab.chips !== false ? tab.subs.find((x) => x.match(hash)) : null;
    if (sub) localStorage.setItem(`${TAB_KEY}.${place}.${key}`, sub.key);
  } catch {
    /* private mode: a place opens at its first tab */
  }
}

/** The address of a tab opened last: its chip opened last, or the tab's own address. */
function lastHref(place, tab) {
  try {
    const key = localStorage.getItem(`${TAB_KEY}.${place}.${tab.key}`);
    return (tab.chips !== false && tab.subs?.find((x) => x.key === key)?.href) || tab.href;
  } catch {
    return tab.href;
  }
}

/**
 * Where a tap on a place goes: the tab opened last there; a tap on the place you are on goes to its
 * first tab (Noah O2.2a). hash: only read so a bar redraws when the address changes.
 */
export function placeHref(p, current = null, hash = '') {
  void hash;
  const tabs = PLACE_TABS[p.key] ?? [];
  if (tabs.length < 2) return tabs[0]?.href ?? p.href;
  // «Anpassen» 4a (Noah 20.10.2026): a start tab you chose wins over «the tab opened last»
  const own = startTab(readCfg(), p.key);
  const start = own ? shownTabs(p.key).find((x) => x.key === own) : null;
  if (start) return start.href;
  if (p.key === current) return shownTabs(p.key)[0]?.href ?? p.href;
  const shown = shownTabs(p.key);
  const last = lastTab(p.key);
  if (last && shown.includes(last)) return lastHref(p.key, last);
  // the place's own address, unless you hid the tab it opens
  const home = tabs.find((x) => x.match(p.href));
  return home && !shown.includes(home) ? (shown[0]?.href ?? p.href) : p.href;
}

/** «Anpassen» 2a (Noah 20.10.2026): the places of the phone bar in your order, without the hidden ones. */
export const menuBar = () => menuPlaces(readCfg(), BAR_PLACES);
/** The places of the sidebar in your order, without the hidden ones; Auswerten stays under Aktiv. */
export const menuSide = () => menuPlaces(readCfg(), PLACES).filter((p) => p.key !== 'quick');

/** «Anpassen» 2a: the tabs of a place in your order without the ones you hid; the tab you are on always stays. */
export function shownTabs(place, hash = '') {
  return visibleTabs(readCfg(), place, orderedTabs(place), hash ? tabOf(place, hash) : null);
}

/* ---------- Impeccable 20.10.2026 P1 (Noah «alles umsetzen», 1a): at most four tabs on a phone, the rest under «Mehr» ---------- */
const ORDER_KEY = 'nav.order';
/** How many tabs a phone shows side by side; the others wait in the «Mehr» window. */
export const PHONE_TABS = 4;
/** Places whose tabs all stand side by side on a phone, up to this many (Noah 21.11.2026 «alle fünf sichtbar»: Auswerten has five). */
const PHONE_ALL = { analysis: 5 };
/** «Touren neu ordnen» (Noah «4a» 12.12.2026): places that show more than four tabs side by side on a phone, the rest waits in «Mehr». */
const PHONE_SHOWN = { trips: 5 };
const phoneCount = (place) => PHONE_SHOWN[place] ?? PHONE_TABS;

/** The tabs of a place in the order you chose (arrows and drag in «Mehr»); new tabs come after, in their own order. */
export function orderedTabs(place) {
  const tabs = PLACE_TABS[place] ?? [];
  let keys = [];
  try {
    keys = JSON.parse(localStorage.getItem(`${ORDER_KEY}.${place}`) || '[]');
  } catch {
    keys = [];
  }
  if (!Array.isArray(keys) || !keys.length) return seasonTabs(place, tabs);
  const at = (k) => {
    const i = keys.indexOf(k);
    return i < 0 ? keys.length + tabs.findIndex((x) => x.key === k) : i;
  };
  return [...tabs].sort((a, b) => at(a.key) - at(b.key));
}

/**
 * «Alles finden» (Noah 22.10.2026 «1a»): in the ski season (December to April) «Ski tours» moves up
 * among the first four tabs of Touren, as long as you did not choose your own order.
 */
export function seasonTabs(place, tabs, month = new Date().getMonth()) {
  if (place !== 'trips' || !(month === 11 || month <= 3)) return tabs;
  const i = tabs.findIndex((x) => x.key === 'ski');
  if (i < PHONE_TABS) return tabs;
  const out = tabs.filter((x) => x.key !== 'ski');
  out.splice(PHONE_TABS - 1, 0, tabs[i]);
  return out;
}

/** Keep the order of the tabs of a place (their keys); null goes back to the app's order. */
export function setTabOrder(place, keys) {
  try {
    if (keys) localStorage.setItem(`${ORDER_KEY}.${place}`, JSON.stringify(keys));
    else localStorage.removeItem(`${ORDER_KEY}.${place}`);
  } catch {
    /* private mode: the order lasts until the page reloads */
  }
}

/**
 * The tabs a phone shows: the first four of your order; when the page you are on is further down,
 * it takes the fourth place, so the lit tab is always in view. more: the rest, for «Mehr».
 */
export function phoneTabs(place, hash = '') {
  const all = shownTabs(place, hash);
  if (all.length <= (PHONE_ALL[place] ?? PHONE_TABS)) return { shown: all, more: [] };
  const cur = tabOf(place, hash);
  const n = phoneCount(place);
  let shown = all.slice(0, n);
  if (cur && !shown.some((x) => x.key === cur)) shown = [...all.slice(0, n - 1), all.find((x) => x.key === cur)];
  return { shown, more: all.filter((x) => !shown.includes(x)) };
}

/** The tab before (-1) or after (+1) the current one, for a swipe on a phone (Noah O2.3a), or null. */
export function tabStep(place, hash, dir) {
  const tabs = shownTabs(place, hash);
  const i = tabs.findIndex((x) => x.key === tabOf(place, hash));
  if (i < 0) return null;
  return tabs[i + dir] ?? null;
}
