// «Fehlerseite nach neuer Version» (Noah 31.12.2026): the app loads itself fresh when a part is gone
export default {
  title: 'No error page after an update',
  lead: 'When an open app misses a part after an update, it now loads itself fresh instead of showing an error.',
  points: [
    { text: 'The error «Failed to fetch dynamically imported module» no longer stays on the screen: the app loads fresh once, your data stays', go: { href: '#/me', where: 'Me › Help › Version, the row «Version … on this device».' } },
  ],
  small: [{ box: 'new', text: 'At most once a minute, never during a ride or while something plays' }],
  test: [
    'Leave the app open while a new version goes online, then open a window on Today.',
    'The app loads itself fresh once; no page says «Something went wrong here».',
  ],
  since: [],
  de: {
    'No error page after an update': 'Keine Fehlerseite nach einem Update',
    'When an open app misses a part after an update, it now loads itself fresh instead of showing an error.': 'Fehlt der offenen App nach einem Update ein Teil, lädt sie sich jetzt frisch, statt einen Fehler zu zeigen.',
    'The error «Failed to fetch dynamically imported module» no longer stays on the screen: the app loads fresh once, your data stays': 'Der Fehler «Failed to fetch dynamically imported module» bleibt nicht mehr stehen: Die App lädt einmal frisch, deine Daten bleiben',
    'Me › Help › Version, the row «Version … on this device».': 'Ich › Hilfe › Version, die Zeile «Version … auf diesem Gerät».',
    'At most once a minute, never during a ride or while something plays': 'Höchstens einmal pro Minute, nie während einer Fahrt oder eines Hörstücks',
    'Leave the app open while a new version goes online, then open a window on Today.': 'Lass die App offen, während eine neue Version online geht, und öffne dann auf Heute ein Fenster.',
    'The app loads itself fresh once; no page says «Something went wrong here».': 'Die App lädt sich einmal frisch; keine Seite sagt «Hier ist etwas schiefgelaufen».',
  },
};
