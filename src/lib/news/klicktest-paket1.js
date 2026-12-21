// Klicktest «Ganze Tour-Reise», Paket 1: vier Fehler behoben (Noah 21.12.2026 «einverstanden mit allem 1-5»)
export default {
  title: 'Four slips fixed on the way from idea to debrief',
  lead: 'An error message no longer ends up as a lesson, «Does the tour fit me?» knows all your rides, a forgotten ride says so, and the day ride no longer ticks off your list by itself.',
  points: [
    { text: 'An error message of the app stays in the Inbox: it no longer appears as a lesson, a note on the way or a task', go: { href: '#/notes', where: 'Notes › Inbox: the report of the error page stays there.' } },
    { text: 'A forgotten ride names its day and leads with «Discard this ride»; Today no longer offers it', go: { href: '#/live', where: 'The card «A ride you began» on the live page.' } },
    { text: 'On a day ride the big button leads to Pack; «Tick everything off in one tap» is a small link with Undo', go: { href: '#/trips', where: 'The page of a day ride, under the band: the small link.' } },
  ],
  small: [{ box: 'fixed', text: '«Does the tour fit me?» reads all your rides (Strava, ledger, GPX), not only the GPX rides' }],
  test: [
    'Open the suggestions, pick a tour: «Does the tour fit me?» compares it with your last rides.',
    'Open a day ride: the big button says «Continue to Pack»; the small link under the band ticks off everything, «Undo» takes it back.',
  ],
  since: [],
  ohneBild: 'The four spots need a recorded ride, an error report and a day ride with the data of the owner; the fictional data set of the picture tool has none. The pictures with real data went to Noah in the thread.',
  de: {
    'Four slips fixed on the way from idea to debrief': 'Vier Fehler auf dem Weg von der Idee zum Rückblick behoben',
    'An error message no longer ends up as a lesson, «Does the tour fit me?» knows all your rides, a forgotten ride says so, and the day ride no longer ticks off your list by itself.': 'Eine Fehlermeldung wird nicht mehr zur Erkenntnis, «Passt die Tour zu mir?» kennt alle deine Fahrten, eine vergessene Fahrt sagt es, und die Tagestour hakt deine Liste nicht mehr von selbst ab.',
    'An error message of the app stays in the Inbox: it no longer appears as a lesson, a note on the way or a task': 'Eine Fehlermeldung der App bleibt im Eingang: Sie erscheint nicht mehr als Erkenntnis, Notiz unterwegs oder Aufgabe',
    'Notes › Inbox: the report of the error page stays there.': 'Notizen › Eingang: Dort bleibt der Bericht der Fehlerseite.',
    '«Does the tour fit me?» reads all your rides (Strava, ledger, GPX), not only the GPX rides': '«Passt die Tour zu mir?» liest alle deine Fahrten (Strava, Fahrtenbuch, GPX), nicht nur die GPX-Fahrten',
    'A forgotten ride names its day and leads with «Discard this ride»; Today no longer offers it': 'Eine vergessene Fahrt nennt ihren Tag und führt mit «Fahrt verwerfen»; Heute bietet sie nicht mehr an',
    'The card «A ride you began» on the live page.': 'Die Karte «Eine Fahrt, die du angefangen hast» auf der Live-Seite.',
    'On a day ride the big button leads to Pack; «Tick everything off in one tap» is a small link with Undo': 'Bei einer Tagestour führt der grosse Knopf zu Packen; «Alles in einem Tipp abhaken» ist ein kleiner Link mit Rückgängig',
    'The page of a day ride, under the band: the small link.': 'Die Seite einer Tagestour, unter dem Band: der kleine Link.',
    'Open the suggestions, pick a tour: «Does the tour fit me?» compares it with your last rides.': 'Öffne die Vorschläge und wähle eine Tour: «Passt die Tour zu mir?» vergleicht sie mit deinen letzten Fahrten.',
    'Open a day ride: the big button says «Continue to Pack»; the small link under the band ticks off everything, «Undo» takes it back.': 'Öffne eine Tagestour: Der grosse Knopf sagt «Weiter zu Packen»; der kleine Link unter dem Band hakt alles ab, «Rückgängig» nimmt es zurück.',
  },
};
