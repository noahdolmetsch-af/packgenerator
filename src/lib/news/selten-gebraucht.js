// «Vereinfachen» 9 (Noah 01.12.2026 «Mit lokalem Zähler»): Ich › Selten gebraucht
export default {
  title: 'See what you rarely use',
  lead: 'The app notes the last day you opened a page, only on this device, and lists what you did not open for 90 days.',
  points: [
    { text: 'Me › More › «Rarely used» lists the functions you did not open for 90 days', go: { href: '#/me/selten' } },
    { text: '«Not for me» stops suggestions for one of them; the page, its address and the search stay', go: { href: '#/me/selten' } },
  ],
  small: [{ box: 'new', text: 'The counter is not in the backup, not in the device sync, and you can switch it off or empty it' }],
  test: [
    'Open Me › More › Rarely used: it says when the list starts (after 30 days of counting).',
    'Switch «Count my use» off: the page says counting is off.',
  ],
  since: ['f.selten'],
  de: {
    'See what you rarely use': 'Sieh, was du selten brauchst',
    'The app notes the last day you opened a page, only on this device, and lists what you did not open for 90 days.': 'Die App merkt sich den letzten Tag, an dem du eine Seite geöffnet hast, nur auf diesem Gerät, und listet auf, was du 90 Tage lang nicht geöffnet hast.',
    'Me › More › «Rarely used» lists the functions you did not open for 90 days': 'Ich › Mehr › «Selten gebraucht» listet die Funktionen, die du 90 Tage lang nicht geöffnet hast',
    '«Not for me» stops suggestions for one of them; the page, its address and the search stay': '«Nicht für mich» stoppt die Vorschläge zu einer davon; Seite, Adresse und Suche bleiben',
    'The counter is not in the backup, not in the device sync, and you can switch it off or empty it': 'Der Zähler steht nicht im Backup und nicht im Geräteabgleich; du kannst ihn ausschalten oder leeren',
    'Open Me › More › Rarely used: it says when the list starts (after 30 days of counting).': 'Öffne Ich › Mehr › Selten gebraucht: Dort steht, wann die Liste beginnt (nach 30 Tagen Zählen).',
    'Switch «Count my use» off: the page says counting is off.': 'Schalte «Meine Nutzung zählen» aus: Die Seite sagt, dass das Zählen aus ist.',
  },
};
