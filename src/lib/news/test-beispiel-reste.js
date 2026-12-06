// «Test- und Beispiel-Reste» (Noah 06.12.2026 «Ja», Gesamtklicktest): the list of what is left of tests and of the first start
export default {
  title: 'Test and example leftovers, deleted one by one',
  lead: 'A new list under Me › More shows tours, rides and templates that still have «test» in their name, and the two example tours of the first start. Each row has «⋯ › Delete».',
  points: [
    { text: 'See what is left of your tests and delete only what you choose', go: { href: '#/me', steps: [{ sel: '[data-me-row="reste"]' }], where: 'Me › More › Test and example leftovers.' } },
    { text: 'Every delete asks first and can be undone; «Recently deleted» keeps it for 30 days', go: null },
  ],
  small: [{ box: 'new', text: 'Found by name only; nothing is deleted or archived by itself' }],
  test: [
    'Open Me › More › Test and example leftovers: the list shows tours, rides and templates with «test» in the name and the example tours.',
    'Tap «⋯» of one row, then «Delete»: a window says what goes; delete, then tap «Undo» within 8 seconds and the row is back.',
    'Make a backup first (the note in the window has a button to Data and backup).',
  ],
  since: [],
  de: {
    'Test and example leftovers, deleted one by one': 'Test- und Beispiel-Reste, einzeln löschen',
    'A new list under Me › More shows tours, rides and templates that still have «test» in their name, and the two example tours of the first start. Each row has «⋯ › Delete».': 'Eine neue Liste unter Ich › Mehr zeigt Touren, Fahrten und Vorlagen, in deren Namen noch «test» steckt, und die zwei Beispiel-Touren vom ersten Start. Jede Zeile hat «⋯ › Löschen».',
    'See what is left of your tests and delete only what you choose': 'Sehen, was von deinen Tests übrig ist, und nur löschen, was du auswählst',
    'Me › More › Test and example leftovers.': 'Ich › Mehr › Test- und Beispiel-Reste.',
    'Every delete asks first and can be undone; «Recently deleted» keeps it for 30 days': 'Jedes Löschen fragt zuerst und lässt sich rückgängig machen; «Zuletzt gelöscht» behält es 30 Tage',
    'Found by name only; nothing is deleted or archived by itself': 'Gefunden nur am Namen; nichts wird von selbst gelöscht oder archiviert',
    'Open Me › More › Test and example leftovers: the list shows tours, rides and templates with «test» in the name and the example tours.': 'Öffne Ich › Mehr › Test- und Beispiel-Reste: Die Liste zeigt Touren, Fahrten und Vorlagen mit «test» im Namen und die Beispiel-Touren.',
    'Tap «⋯» of one row, then «Delete»: a window says what goes; delete, then tap «Undo» within 8 seconds and the row is back.': 'Tippe das «⋯» einer Zeile, dann «Löschen»: Ein Fenster sagt, was weggeht; lösche, tippe dann innerhalb von 8 Sekunden «Rückgängig» und die Zeile ist zurück.',
    'Make a backup first (the note in the window has a button to Data and backup).': 'Mach zuerst ein Backup (der Hinweis im Fenster führt zu Daten und Backup).',
  },
};
