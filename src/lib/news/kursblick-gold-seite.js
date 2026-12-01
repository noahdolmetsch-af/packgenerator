// «Kursblick» Gold-Seite (Noah 30.11.2026 «1a 2a 3a»): the reference value, the table «Today against earlier», the line below
export default {
  title: 'Kursblick: gold at a glance',
  lead: 'The gold page now shows your reference value first and, in one table, today\'s price against every earlier period.',
  points: [
    { text: 'My reference value: the amount of your purchase (CHF 500) on the reference day (1 Nov 2026) and what it is worth today, worked out with every new close', go: { href: '#/kurse/gold', steps: [{ sel: '[data-referenz]' }], where: 'In Kursblick, tab «Gold», once the prices are loaded' } },
    { text: 'Today against earlier: 3 days to 10 years in one table, with the change and a bar for where today\'s price stands in that period', go: { href: '#/kurse/gold', steps: [{ sel: '[data-alle]' }], where: 'In Kursblick, tab «Gold», once the prices are loaded' } },
    { text: 'Tap a row and its line appears below the table', go: { href: '#/kurse/gold', steps: [{ sel: '[data-alle]' }], where: 'In Kursblick, tab «Gold», once the prices are loaded' } },
  ],
  small: [{ box: 'new', text: 'The amount, the reference day and the rows are yours to change: add your own period, remove a row with Undo' }],
  test: ['Open Kursblick › «Gold»: at the top stands «My reference value» with CHF 500 and what it is worth today.', 'In the table «Today against earlier» tap «3 months»: the line below changes to 3 months.', 'Tap «Change rows», remove a row and tap «Undo»; tap «Own period» and add 45 days.'],
  since: [],
  de: {
    'Kursblick: gold at a glance': 'Kursblick: Gold auf einen Blick',
    'The gold page now shows your reference value first and, in one table, today\'s price against every earlier period.': 'Die Gold-Seite zeigt jetzt zuerst deinen Referenzwert und in einer Tabelle den heutigen Preis gegenüber jedem früheren Zeitraum.',
    'My reference value: the amount of your purchase (CHF 500) on the reference day (1 Nov 2026) and what it is worth today, worked out with every new close': 'Mein Referenzwert: der Betrag deines Einkaufs (CHF 500) am Referenztag (1. Nov. 2026) und was er heute wert ist, mit jedem neuen Schlusskurs neu gerechnet',
    'Today against earlier: 3 days to 10 years in one table, with the change and a bar for where today\'s price stands in that period': 'Heute gegenüber früher: 3 Tage bis 10 Jahre in einer Tabelle, mit der Veränderung und einem Balken, wo der heutige Preis in diesem Zeitraum steht',
    'In Kursblick, tab «Gold», once the prices are loaded': 'In Kursblick im Reiter «Gold», sobald die Kurse geladen sind',
    'Tap a row and its line appears below the table': 'Tippe auf eine Zeile, dann erscheint ihr Verlauf unter der Tabelle',
    'The amount, the reference day and the rows are yours to change: add your own period, remove a row with Undo': 'Betrag, Referenztag und Zeilen kannst du ändern: Füge einen eigenen Zeitraum hinzu, entferne eine Zeile mit Rückgängig',
    'Open Kursblick › «Gold»: at the top stands «My reference value» with CHF 500 and what it is worth today.': 'Öffne Kursblick › «Gold»: Oben steht «Mein Referenzwert» mit CHF 500 und was er heute wert ist.',
    'In the table «Today against earlier» tap «3 months»: the line below changes to 3 months.': 'Tippe in der Tabelle «Heute gegenüber früher» auf «3 Monate»: Der Verlauf darunter wechselt auf 3 Monate.',
    'Tap «Change rows», remove a row and tap «Undo»; tap «Own period» and add 45 days.': 'Tippe auf «Zeilen ändern», entferne eine Zeile und tippe auf «Rückgängig»; tippe auf «Eigener Zeitraum» und füge 45 Tage hinzu.',
  },
};
