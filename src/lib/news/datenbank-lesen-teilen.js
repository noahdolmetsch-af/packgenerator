// «Datenbank beim Start» (Noah 30.11.2026 «fortfahren», Thread «App doppelt so schnell machen», Paket 3): die Velo-Fahrten werden beim Start einmal gelesen statt achtmal
export default {
  title: 'The app reads your bike rides only once at the start',
  lead: 'When the app opens, several places used to read the same list of bike rides one after the other. Now the list is read once and shared. Nothing changes on screen.',
  points: [{ text: 'A little less waiting at the start, most on the phone', go: { href: '#/' } }],
  small: [{ box: 'new', text: 'Your rides, kilometres and bike pages show the same numbers as before: only the reading at the start is saved' }],
  test: ['Close the app completely and open it again: Today shows the week and the kilometres as before.', 'Change a ride in «Training» (for example mark a ride as «not counted»), then open «Today» and «Bikes»: the kilometres follow at once.'],
  since: [],
  de: {
    'The app reads your bike rides only once at the start': 'Die App liest deine Velo-Fahrten beim Start nur noch einmal',
    'When the app opens, several places used to read the same list of bike rides one after the other. Now the list is read once and shared. Nothing changes on screen.': 'Beim Öffnen lasen mehrere Stellen nacheinander dieselbe Liste der Velo-Fahrten. Jetzt wird die Liste einmal gelesen und geteilt. Auf dem Bildschirm ändert sich nichts.',
    'A little less waiting at the start, most on the phone': 'Etwas weniger Warten beim Start, am meisten am Handy',
    'Your rides, kilometres and bike pages show the same numbers as before: only the reading at the start is saved': 'Deine Fahrten, Kilometer und Velo-Seiten zeigen dieselben Zahlen wie vorher: nur das Lesen beim Start wird gespart',
    'Close the app completely and open it again: Today shows the week and the kilometres as before.': 'Schliesse die App ganz und öffne sie neu: Heute zeigt die Woche und die Kilometer wie vorher.',
    'Change a ride in «Training» (for example mark a ride as «not counted»), then open «Today» and «Bikes»: the kilometres follow at once.': 'Ändere eine Fahrt in «Training» (zum Beispiel «nicht zählen»), öffne dann «Heute» und «Velos»: die Kilometer ziehen sofort mit.',
  },
};
