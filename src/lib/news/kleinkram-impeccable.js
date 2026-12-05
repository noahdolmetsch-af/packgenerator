// «Kleinkram aufgeräumt» (Noah «1a 2a 3a» 04.12.2026, impeccable-Gesamttest Punkte 8, 9, 12): Ich, Vorrat, Hilfe und Funktionen
export default {
  title: 'Three small tidy-ups',
  lead: 'One line for the data backup under Me, one calm line instead of two empty cards under Supplies, and the search first on Help and functions.',
  points: [
    { text: 'Under Me › Waiting for you the backup and «Keep my data» are one line with two buttons', go: { href: '#/me', where: 'Me › Waiting for you (only while there is no recent backup and the browser has not yet agreed to keep your data).' } },
    { text: 'Under Supplies nothing to buy and nothing expiring is one calm line, no longer two empty cards', go: { href: '#/gear/supplies', steps: [{ sel: '[data-supplies-calm]' }], where: 'Gear › Supplies, when nothing is to be bought and nothing expires.' } },
    { text: 'On Help and functions the search is the first thing', go: { href: '#/features', steps: [{ sel: '[data-block="search"]' }] } },
  ],
  small: [],
  ohneBild: 'Die drei Stellen hängen an Daten und Browser-Zustand (Backup, Vorrat leer); ein Vorher-Bild aus den erfundenen Daten zeigt sie nicht zuverlässig.',
  test: [
    'Open Me: if «Waiting for you» lists a backup, the line has the button «Make a backup» and, next to it, «Keep my data» (no second card).',
    'Open Gear › Supplies with nothing to buy: one line «Nothing to buy and nothing expires in the next 2 weeks.».',
    'Open Help and functions: the search field stands right under the title.',
  ],
  since: [],
  de: {
    'Three small tidy-ups': 'Drei kleine Aufräumarbeiten',
    'One line for the data backup under Me, one calm line instead of two empty cards under Supplies, and the search first on Help and functions.': 'Eine Zeile für die Datensicherung bei Ich, eine ruhige Zeile statt zweier leerer Karten bei Vorrat und die Suche zuerst bei Hilfe und Funktionen.',
    'Under Me › Waiting for you the backup and «Keep my data» are one line with two buttons': 'Bei Ich › Wartet auf dich sind das Backup und «Daten behalten» eine Zeile mit zwei Knöpfen',
    'Me › Waiting for you (only while there is no recent backup and the browser has not yet agreed to keep your data).': 'Ich › Wartet auf dich (nur solange kein frisches Backup da ist und der Browser deine Daten noch nicht behält).',
    'Under Supplies nothing to buy and nothing expiring is one calm line, no longer two empty cards': 'Bei Vorrat sind «nichts zu kaufen» und «nichts läuft ab» eine ruhige Zeile, nicht mehr zwei leere Karten',
    'Gear › Supplies, when nothing is to be bought and nothing expires.': 'Velos und Material › Vorrat, wenn nichts zu kaufen ist und nichts abläuft.',
    'On Help and functions the search is the first thing': 'Bei Hilfe und Funktionen steht die Suche als Erstes',
    'Open Me: if «Waiting for you» lists a backup, the line has the button «Make a backup» and, next to it, «Keep my data» (no second card).': 'Öffne Ich: steht in «Wartet auf dich» ein Backup, hat die Zeile den Knopf «Backup speichern» und daneben «Daten behalten» (keine zweite Karte).',
    'Open Gear › Supplies with nothing to buy: one line «Nothing to buy and nothing expires in the next 2 weeks.».': 'Öffne Velos und Material › Vorrat, wenn nichts zu kaufen ist: eine Zeile «Nichts zu kaufen, und in den nächsten 2 Wochen läuft nichts ab.».',
    'Open Help and functions: the search field stands right under the title.': 'Öffne Hilfe und Funktionen: das Suchfeld steht gleich unter dem Titel.',
  },
};
