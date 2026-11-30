// «Heute liest gleichzeitig» (Noah 30.11.2026 «zuerst die Absprache mit dem Heute-Thread», Thread «App doppelt so schnell machen», Paket 3b): Heute startet seine Datenbank-Abfragen zusammen statt nacheinander
export default {
  title: 'Today starts all its reads together',
  lead: 'When Today opens, it used to ask the database for its lists one after the other. Now it asks for all of them at once. Nothing changes on screen.',
  points: [{ text: 'Today shows its content a little sooner', go: { href: '#/' } }],
  small: [{ box: 'new', text: 'Same cards, same numbers, same order: only the waiting at the start is shorter' }],
  test: ['Close the app completely and open it again: Today shows the greeting, the cards and the week as before, nothing jumps.', 'Add a to-do or change a ride, then look at Today: the change shows at once.'],
  since: [],
  de: {
    'Today starts all its reads together': 'Heute startet seine Abfragen gleichzeitig',
    'When Today opens, it used to ask the database for its lists one after the other. Now it asks for all of them at once. Nothing changes on screen.': 'Beim Öffnen hat Heute die Datenbank nach seinen Listen nacheinander gefragt. Jetzt fragt es nach allen gleichzeitig. Auf dem Bildschirm ändert sich nichts.',
    'Today shows its content a little sooner': 'Heute zeigt seinen Inhalt etwas früher',
    'Same cards, same numbers, same order: only the waiting at the start is shorter': 'Dieselben Karten, dieselben Zahlen, dieselbe Reihenfolge: nur das Warten beim Start ist kürzer',
    'Close the app completely and open it again: Today shows the greeting, the cards and the week as before, nothing jumps.': 'Schliesse die App ganz und öffne sie neu: Heute zeigt den Gruss, die Karten und die Woche wie vorher, nichts springt.',
    'Add a to-do or change a ride, then look at Today: the change shows at once.': 'Lege eine Aufgabe an oder ändere eine Fahrt, schau dann auf Heute: die Änderung ist sofort da.',
  },
};
