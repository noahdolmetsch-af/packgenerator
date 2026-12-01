// «Datenbank beim Start» (Noah 30.11.2026 «fortfahren», 01.12.2026 «1a» = ein Thema, ein PR; Thread «App doppelt so schnell machen», Paket 3 und 3b): Heute startet seine Abfragen zusammen und liest die Velo-Fahrten einmal
export default {
  title: 'Today reads its data together and your bike rides only once',
  lead: 'When the app opens, Today used to ask the database for its lists one after the other, and several places read the same list of bike rides again and again. Now Today asks for everything at once and the rides are read once and shared. Nothing changes on screen.',
  points: [
    { text: 'Today shows its content a little sooner, most on the phone', go: { href: '#/' } },
    { text: 'Your rides, kilometres and bike pages show the same numbers as before', go: { href: '#/' } },
  ],
  small: [{ box: 'new', text: 'Same cards, same numbers, same order: only the waiting at the start is shorter' }],
  test: ['Close the app completely and open it again: Today shows the greeting, the cards, the week and the kilometres as before, nothing jumps.', 'Change a ride in «Training» (for example mark a ride as «not counted») or add a to-do, then open «Today» and «Bikes»: the change shows at once.'],
  since: [],
  de: {
    'Today reads its data together and your bike rides only once': 'Heute liest seine Daten zusammen und deine Velo-Fahrten nur einmal',
    'When the app opens, Today used to ask the database for its lists one after the other, and several places read the same list of bike rides again and again. Now Today asks for everything at once and the rides are read once and shared. Nothing changes on screen.': 'Beim Öffnen hat Heute die Datenbank nach seinen Listen nacheinander gefragt, und mehrere Stellen lasen immer wieder dieselbe Liste der Velo-Fahrten. Jetzt fragt Heute nach allem gleichzeitig, und die Fahrten werden einmal gelesen und geteilt. Auf dem Bildschirm ändert sich nichts.',
    'Today shows its content a little sooner, most on the phone': 'Heute zeigt seinen Inhalt etwas früher, am meisten am Handy',
    'Your rides, kilometres and bike pages show the same numbers as before': 'Deine Fahrten, Kilometer und Velo-Seiten zeigen dieselben Zahlen wie vorher',
    'Same cards, same numbers, same order: only the waiting at the start is shorter': 'Dieselben Karten, dieselben Zahlen, dieselbe Reihenfolge: nur das Warten beim Start ist kürzer',
    'Close the app completely and open it again: Today shows the greeting, the cards, the week and the kilometres as before, nothing jumps.': 'Schliesse die App ganz und öffne sie neu: Heute zeigt den Gruss, die Karten, die Woche und die Kilometer wie vorher, nichts springt.',
    'Change a ride in «Training» (for example mark a ride as «not counted») or add a to-do, then open «Today» and «Bikes»: the change shows at once.': 'Ändere eine Fahrt in «Training» (zum Beispiel «nicht zählen») oder lege eine Aufgabe an, öffne dann «Heute» und «Velos»: die Änderung ist sofort da.',
  },
};
