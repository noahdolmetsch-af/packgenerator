// Material einfacher, Schritt 3 (Noah «1-5a» 20.12.2026, Thread «Materialverwaltung einfacher machen»): ein Weg und ein Wort pro Sache
export default {
  title: 'Gear: one way to each thing',
  lead: '«View» holds only the views of your list, «Most used» and «Proven» are one view, and the end of the page is one line.',
  points: [
    { text: '«View» shows only the views of this list; Wishlist, Supplies and Lending list are their chips, «Weight by category» is in «…»', go: { href: '#/gear', where: 'Gear › «View».' } },
    { text: '«Proven» shows what you used on most trips (it holds «Most used» too)', go: { href: '#/gear?view=proven' } },
    { text: 'The end of the page is one line «More on Gear»: tools, templates, packing, all functions; work on shoes and cleats is in Bikes › Workshop', go: { href: '#/bikes?tab=shop', where: 'Bikes and gear › Workshop.' } },
  ],
  test: [
    'Open Bikes and gear › Gear and tap «View»: you see All, Proven, Favourite things, Never used, Stays at home and Unweighed, no links to other lists.',
    'Scroll to the end of Gear: one line «More on Gear» with chips. Tap «Tools»: the tools open under the line.',
  ],
  since: [],
  de: {
    'Gear: one way to each thing': 'Material: ein Weg zu jeder Sache',
    '«View» holds only the views of your list, «Most used» and «Proven» are one view, and the end of the page is one line.': '«Ansicht» enthält nur noch die Ansichten deiner Liste, «Meist genutzt» und «Bewährt» sind eine Ansicht, und das Seitenende ist eine Zeile.',
    '«View» shows only the views of this list; Wishlist, Supplies and Lending list are their chips, «Weight by category» is in «…»': '«Ansicht» zeigt nur die Ansichten dieser Liste; Wunschliste, Vorrat und Leihliste sind ihre Chips, «Gewicht nach Kategorie» steht im «…»',
    'Gear › «View».': 'Material › «Ansicht».',
    '«Proven» shows what you used on most trips (it holds «Most used» too)': '«Bewährt» zeigt, was du auf den meisten Touren gebraucht hast (es enthält auch «Meist genutzt»)',
    'The end of the page is one line «More on Gear»: tools, templates, packing, all functions; work on shoes and cleats is in Bikes › Workshop': 'Das Seitenende ist eine Zeile «Mehr zu Material»: Werkzeuge, Vorlagen, Packen, alle Funktionen; Arbeiten an Schuhen und Cleats stehen in Velos › Werkstatt',
    'Bikes and gear › Workshop.': 'Velos und Material › Werkstatt.',
    'Open Bikes and gear › Gear and tap «View»: you see All, Proven, Favourite things, Never used, Stays at home and Unweighed, no links to other lists.': 'Öffne Velos und Material › Material und tippe «Ansicht»: Du siehst Alle, Bewährt, Favoriten, Nie gebraucht, Bleibt zu Hause und Ungewogen, keine Links zu anderen Listen.',
    'Scroll to the end of Gear: one line «More on Gear» with chips. Tap «Tools»: the tools open under the line.': 'Scrolle ans Ende von Material: eine Zeile «Mehr zu Material» mit Chips. Tippe «Werkzeuge»: Die Werkzeuge öffnen sich unter der Zeile.',
  },
};
