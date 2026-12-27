/**
 * Durchklick Etappe 2, Frage 1a (Noah 05.11.2026): on a phone the two cards «Belongs to …» and «All here» start as ONE line
 * on the pages where the page itself should come first (Packing, Trips, Material, Bikes, Weather), like «What you can do here» already
 * does (like the line «What you can do here» did until 09.11.2026). A tap on the line opens the card; «Fold the card» closes it again. The choice is
 * kept per card in the settings (so in the backup). Computer and tablets keep the open cards. Pure; CardFold.svelte uses it.
 */

/** The setting that keeps the choices: { [card id]: true opened | false folded }. */
export const CARDS_KEY = 'karten.offen';

/** The cards that start as one line on a phone: 'gd:<page>' is «Belongs to …» of a page, 'ah:<area>' is «All here» of an area. */
export const START_FOLDED = ['gd:pack', 'gd:trips', 'gd:bikes', 'gd:gear', 'gd:me', 'gd:debrief', 'gd:neuland', 'gd:wetter', 'ah:trips', 'ah:gear', 'ah:bikes', 'ah:plan', 'ah:aktiv', 'au:alle',
  // Auswerten › Woche (Fund F-14 des täglichen Laufs, 01.12.2026): ab der zweiten Karte eine Zeile, sonst ist die Seite 12'700 px lang
  'wo:verlauf', 'wo:hinweise', 'wo:gefuehl', 'wo:zeitraum', 'wo:mehr',
  // Tourenvorschläge, eine Tour (Noah «3a» 13.12.2026, thread «Lange Seiten einklappen»): die Teile unter der Einkehr, auf der Tour-Seite sonst 3 Bildschirme mehr
  'vs:schlafen', 'vs:hoehe', 'vs:anstiege', 'vs:anreise', 'vs:neuland', 'vs:stimmen', 'vs:rast',
  // Ich › Darstellung (Noah «4a» 13.12.2026): die Schalter der Bedienung in drei Gruppen, die Vorschläge als eine Zeile; sonst 4'900 px am Handy
  'lk:eingabe', 'lk:anzeige', 'lk:ruhe', 'lk:probe', 'lk:vorschlaege', 'lk:diktat', 'lk:ki',
  // Ich › Wi gaht's? (Noah 14.12.2026, Frage 3a): die Einstellungen unter den Fragen als eine Zeile; sonst 4'800 px am Handy
  'ab:einstellungen',
  // Auswerten › Wochenblick (Noah «4 steuerteilen einklappen» 14.12.2026): Sprung-Chips, Zeitraum und Detailgrad als eine Zeile (mit always auf jedem Bildschirm)
  'wo:steuer',
  // Touren › Träume (Noah «4a» 13.12.2026): Biwak, Ausflugstipps und Weisse Flecken als je eine Zeile am Handy; sonst 6'600 px
  'dr:biwak', 'dr:tipps', 'dr:flecken'];

/** The stored choices, anything but true/false left out. */
export const openMapOf = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x === 'boolean')) : {});

/** Whether a card shows as one line: the stored choice, else folded on a phone for the cards of START_FOLDED. */
export function cardFolded(map, id, phone, first = START_FOLDED) {
  const m = openMapOf(map);
  return id in m ? !m[id] : !!phone && first.includes(id);
}
