// «Zum Prüfen räumt auf»: Fahrten vor dem Startwert und Kopien warten nicht mehr (Noah 30.11.2026 «1a», Thread «Abhaken auf einen Blick verbessern»)
export default {
  title: 'To check: only what needs you',
  lead: 'Rides that are already in the start value of your bike, and copies of the same ride, no longer wait in «To check».',
  points: [
    { text: 'A ride before the start value of its bike is always «already in», also a long one. Before, the check for «unusually long» held many of them back', go: { href: '#/bikes?tab=care&view=strava-check', where: 'Velo › Care › Strava › To check: open the page once, the list shrinks and a line says how many rides were put away (with Undo).' } },
    { text: 'A ride that stands several times in the ride ledger waits only once; the copies stay out and nothing is lost', go: { href: '#/bikes?tab=care&view=strava-check', where: 'Velo › Care › Strava › To check: each ride shows once.' } },
    { text: '«Longer than usual» is only said when the bike knows at least 10 rides of its own', go: { href: '#/bikes?tab=care&view=strava-check', where: 'Velo › Care › Strava › To check: only rides that really need a look are left.' } },
  ],
  small: [],
  test: [
    'Open Velo › Care › Strava › To check: a line says how many rides were put away, with Undo.',
    'Look at the list: only rides that really need your decision are left.',
  ],
  since: [],
  de: {
    'To check: only what needs you': 'Zum Prüfen: nur, was dich braucht',
    'Rides that are already in the start value of your bike, and copies of the same ride, no longer wait in «To check».': 'Fahrten, die schon im Startwert deines Velos stecken, und Kopien derselben Fahrt warten nicht mehr in «Zum Prüfen».',
    'A ride before the start value of its bike is always «already in», also a long one. Before, the check for «unusually long» held many of them back': 'Eine Fahrt vor dem Startwert ihres Velos ist immer «schon drin», auch eine lange. Vorher hielt die Prüfung «ungewöhnlich lang» viele davon zurück',
    'Velo › Care › Strava › To check: open the page once, the list shrinks and a line says how many rides were put away (with Undo).': 'Velo › Pflege › Strava › Zum Prüfen: Seite einmal öffnen, die Liste wird kürzer und eine Zeile sagt, wie viele Fahrten weggeräumt wurden (mit Rückgängig).',
    'A ride that stands several times in the ride ledger waits only once; the copies stay out and nothing is lost': 'Eine Fahrt, die mehrfach im km-Buch steht, wartet nur einmal; die Kopien bleiben draussen und nichts geht verloren',
    'Velo › Care › Strava › To check: each ride shows once.': 'Velo › Pflege › Strava › Zum Prüfen: jede Fahrt steht einmal da.',
    '«Longer than usual» is only said when the bike knows at least 10 rides of its own': '«Länger als üblich» wird erst gesagt, wenn das Velo mindestens 10 eigene Fahrten kennt',
    'Velo › Care › Strava › To check: only rides that really need a look are left.': 'Velo › Pflege › Strava › Zum Prüfen: übrig bleiben nur Fahrten, die wirklich einen Blick brauchen.',
    'Open Velo › Care › Strava › To check: a line says how many rides were put away, with Undo.': 'Öffne Velo › Pflege › Strava › Zum Prüfen: eine Zeile sagt, wie viele Fahrten weggeräumt wurden, mit Rückgängig.',
    'Look at the list: only rides that really need your decision are left.': 'Schau auf die Liste: übrig bleiben nur Fahrten, die wirklich deine Entscheidung brauchen.',
  },
};
