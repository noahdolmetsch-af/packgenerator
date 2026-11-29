// «Gemeinden abhaken» Paket 2 (Noah 27.11.2026 «1a 2b 3a 4a 5a»): Touren › Träume › Neue Gemeinden
export default {
  title: 'Tours for new municipalities',
  lead: 'A new page ranks the tours of the suggestions by how many municipalities you have not been in yet.',
  points: [
    { text: 'Trips › Dreams › New municipalities: the tours with the most new municipalities first, with start and end, time, kilometres, climb and the journey', go: { href: '#/trips/gemeinden', steps: [{ sel: '[data-ng-list]' }] } },
    { text: 'Choose half a day, a whole day or a weekend; the choice is kept', go: { href: '#/trips/gemeinden', steps: [{ sel: '[data-ng-filter]' }] } },
    { text: 'The goal card on Neuland and the line on Today lead to the page', go: { href: '#/neuland', steps: [{ sel: '[data-gz-tours]' }] } },
  ],
  small: [{ box: 'new', text: 'The journey is a rough guess from home; a real timetable follows' }],
  test: ['Open Neuland and tap «Tours for new municipalities»: the tours are listed, the first brings the most new municipalities.', 'Tap «Weekend»: only tours of several stages stay. Tap a card: the tour opens.'],
  since: ['f.gemeindentouren'],
  de: {
    'Tours for new municipalities': 'Touren für neue Gemeinden',
    'A new page ranks the tours of the suggestions by how many municipalities you have not been in yet.': 'Eine neue Seite ordnet die Touren der Vorschläge danach, in wie vielen Gemeinden du noch nicht warst.',
    'Trips › Dreams › New municipalities: the tours with the most new municipalities first, with start and end, time, kilometres, climb and the journey': 'Touren › Träume › Neue Gemeinden: die Touren mit den meisten neuen Gemeinden zuerst, mit Start und Ziel, Zeit, Kilometern, Höhenmetern und Anreise',
    'Choose half a day, a whole day or a weekend; the choice is kept': 'Halber Tag, ganzer Tag oder Wochenende wählen; die Wahl wird gemerkt',
    'The goal card on Neuland and the line on Today lead to the page': 'Die Ziel-Karte auf Neuland und die Zeile auf Heute führen zur Seite',
    'The journey is a rough guess from home; a real timetable follows': 'Die Anreise ist eine grobe Schätzung ab Zuhause; ein echter Fahrplan folgt',
    'Open Neuland and tap «Tours for new municipalities»: the tours are listed, the first brings the most new municipalities.': 'Neuland öffnen und «Touren für neue Gemeinden» antippen: die Touren stehen in einer Liste, die erste bringt die meisten neuen Gemeinden.',
    'Tap «Weekend»: only tours of several stages stay. Tap a card: the tour opens.': '«Wochenende» antippen: es bleiben nur Touren aus mehreren Etappen. Eine Karte antippen: die Tour öffnet sich.',
  },
};
