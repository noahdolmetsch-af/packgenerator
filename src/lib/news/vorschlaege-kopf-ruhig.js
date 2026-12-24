// Impeccable-Test «Touren» 24.12.2026 (Noah «1-5a», Punkt 4): Tourenvorschläge ohne Erklärabsatz, Kanton zuerst, Suchen in einer Zeile
export default {
  title: 'Tour suggestions: the first tour stands higher',
  lead: 'The tour suggestions start with the filters and the tours. The explaining paragraph is gone, the note «Only hard tours» is shorter, and the canton comes first.',
  points: [
    { text: 'No more paragraph above the filters: the first tour rises on the phone and on the computer', go: { href: '#/trips/vorschlaege', where: 'Trips › Adventure › Suggestions, right under the title.' } },
    { text: 'The canton is the first filter; «Saved searches» are one row right below it', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › Filters: first Region, then Saved searches.' } },
  ],
  small: [{ box: 'fixed', text: 'Tour suggestions: calmer start, canton first' }],
  test: [
    'Open Trips › Adventure › Suggestions: under the title come the filters and the tours, with no explaining paragraph.',
    'Open the filters: «Region» is the first row, «Saved searches» follows in one row with «Keep this search».',
  ],
  since: [],
  de: {
    'Tour suggestions: the first tour stands higher': 'Tourenvorschläge: Die erste Tour steht höher',
    'The tour suggestions start with the filters and the tours. The explaining paragraph is gone, the note «Only hard tours» is shorter, and the canton comes first.': 'Die Tourenvorschläge beginnen mit den Filtern und den Touren. Der Erklärabsatz ist weg, der Hinweis «Nur schwere Touren» ist kürzer, und der Kanton kommt zuerst.',
    'No more paragraph above the filters: the first tour rises on the phone and on the computer': 'Kein Absatz mehr über den Filtern: Die erste Tour rückt am Handy und am Computer nach oben',
    'Trips › Adventure › Suggestions, right under the title.': 'Touren › Abenteuer › Vorschläge, gleich unter dem Titel.',
    'The canton is the first filter; «Saved searches» are one row right below it': 'Der Kanton ist der erste Filter; die «Gespeicherten Suchen» stehen in einer Zeile gleich darunter',
    'Tour suggestions › Filters: first Region, then Saved searches.': 'Tourenvorschläge › Filter: zuerst Kanton, dann Gespeicherte Suchen.',
    'Tour suggestions: calmer start, canton first': 'Tourenvorschläge: ruhigerer Anfang, Kanton zuerst',
    'Open Trips › Adventure › Suggestions: under the title come the filters and the tours, with no explaining paragraph.': 'Öffne Touren › Abenteuer › Vorschläge: Unter dem Titel kommen die Filter und die Touren, ohne Erklärabsatz.',
    'Open the filters: «Region» is the first row, «Saved searches» follows in one row with «Keep this search».': 'Öffne die Filter: «Kanton» ist die erste Zeile, «Gespeicherte Suchen» folgt als eine Zeile mit «Diese Suche merken».',
  },
};
