// «Routenbuch wie das erste Buch» (Noah 13.12.2026 «1a danach b 2a 3a», «Reiter plus Warnung unterwegs»)
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Route book». With the book file loaded the book opens as a page of its own.' };
export default {
  ohneBild: 'The route book lives inside a single race and needs a book file, which the picture tool cannot choose.',
  title: 'Route book as a book',
  lead: 'Choose your finished book file once: the route book then opens as a page of its own, like the first book.',
  points: [
    { text: '«Where am I?»: type the kilometre or push the slider, see height and next climb, and choose when you arrive: places that are surely shut then stay out', go: WHERE },
    { text: 'Every stop shows the distance, the metres of climb, the detour, the opening hours, a map link and the phone; hotels show top hotel, luxury and spa', go: WHERE },
    { text: '«Gaps» lists the longest stretches without a shop or bakery and without any food or water, with kilometres, place to place and climb', go: WHERE },
  ],
  small: [{ box: 'new', text: 'On the way, «Where am I?» warns when a long gap without supplies begins soon', go: WHERE }],
  test: [
    'Open a race under Trips › Races, tab «Route book». At the end of the tab choose your book file.',
    'The book opens: type a kilometre, for example 500. Food, water, beds, bike, way out and hotels follow. Choose «Mon–Fri evening» under «I arrive» and see places drop out.',
    'Tap «Gaps»: the two tables show the longest gaps. Choose «in the middle of the night»: the gaps get longer.',
    'Under «Info» you can load another file or remove the book data (with undo).',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Route book». With the book file loaded the book opens as a page of its own.': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Routenbuch». Mit geladener Buchdatei öffnet sich das Buch als eigene Seite.',
    'The route book lives inside a single race and needs a book file, which the picture tool cannot choose.': 'Das Routenbuch liegt in einem einzelnen Rennen und braucht eine Buchdatei, die das Bilder-Werkzeug nicht wählen kann.',
    'Route book as a book': 'Routenbuch wie ein Buch',
    'Choose your finished book file once: the route book then opens as a page of its own, like the first book.': 'Wähle deine fertige Buchdatei einmal aus: das Routenbuch öffnet sich dann als eigene Seite, wie das erste Buch.',
    '«Where am I?»: type the kilometre or push the slider, see height and next climb, and choose when you arrive: places that are surely shut then stay out': '«Wo bin ich?»: Kilometer eintippen oder Schieber ziehen, Höhe und nächsten Anstieg sehen und die Ankunftszeit wählen: Orte, die dann sicher zu sind, bleiben draussen',
    'Every stop shows the distance, the metres of climb, the detour, the opening hours, a map link and the phone; hotels show top hotel, luxury and spa': 'Jeder Stopp zeigt Abstand, Höhenmeter, Umweg, Öffnungszeiten, einen Kartenlink und das Telefon; Hotels zeigen Top-Hotel, Luxus und Spa',
    '«Gaps» lists the longest stretches without a shop or bakery and without any food or water, with kilometres, place to place and climb': '«Lücken» listet die längsten Strecken ohne Laden oder Bäckerei und ohne jede Verpflegung, mit Kilometern, Ort zu Ort und Höhenmetern',
    'On the way, «Where am I?» warns when a long gap without supplies begins soon': 'Unterwegs warnt «Wo bin ich?», wenn bald eine lange Lücke ohne Vorräte beginnt',
    'Open a race under Trips › Races, tab «Route book». At the end of the tab choose your book file.': 'Öffne ein Rennen unter Touren › Rennen, Reiter «Routenbuch». Wähle am Ende des Reiters deine Buchdatei.',
    'The book opens: type a kilometre, for example 500. Food, water, beds, bike, way out and hotels follow. Choose «Mon–Fri evening» under «I arrive» and see places drop out.': 'Das Buch öffnet sich: Tippe einen Kilometer ein, zum Beispiel 500. Essen, Wasser, Betten, Velo, Ausstieg und Hotels folgen. Wähle bei «Ich komme an» «Mo–Fr Abend» und sieh, wie Orte wegfallen.',
    'Tap «Gaps»: the two tables show the longest gaps. Choose «in the middle of the night»: the gaps get longer.': 'Tippe auf «Lücken»: die zwei Tabellen zeigen die längsten Lücken. Wähle «mitten in der Nacht»: die Lücken werden länger.',
    'Under «Info» you can load another file or remove the book data (with undo).': 'Unter «Info» lädst du eine andere Datei oder entfernst die Buchdaten (mit Rückgängig).',
  },
};
