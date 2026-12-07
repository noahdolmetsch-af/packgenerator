// «Auswerten: Stand statt Heute» (Noah 07.12.2026 «1-5a», Navigation Punkt 3)
export default {
  title: 'Auswerten: the first page is called «Stand»',
  lead: 'The first tab of Auswerten, its chip and its title now say «Stand» instead of «Heute», because «Heute» already is a place of its own.',
  points: [
    { text: 'In Auswerten the first tab, its chip and the title above the page are called «Status» («Stand» in German); the place «Today» is unchanged', go: { href: '#/auswerten', where: 'Open Auswerten: the first tab and the title say «Stand».' } },
  ],
  small: [],
  test: [
    'Open Auswerten: the first tab, the first chip and the title above the page all say «Stand»; the bar at the bottom still says «Heute» for the place.',
    'Tap «Woche» and then «Stand» again: the page opens at the same address and the tab stays lit.',
  ],
  since: [],
  de: {
    'Auswerten: the first page is called «Stand»': 'Auswerten: die erste Seite heisst «Stand»',
    'The first tab of Auswerten, its chip and its title now say «Stand» instead of «Heute», because «Heute» already is a place of its own.': 'Der erste Reiter von Auswerten, sein Chip und sein Titel heissen jetzt «Stand» statt «Heute», weil «Heute» schon ein Ort für sich ist.',
    'In Auswerten the first tab, its chip and the title above the page are called «Status» («Stand» in German); the place «Today» is unchanged': 'In Auswerten heissen der erste Reiter, sein Chip und der Titel über der Seite «Stand»; der Ort «Heute» bleibt unverändert',
    'Open Auswerten: the first tab and the title say «Stand».': 'Auswerten öffnen: Der erste Reiter und der Titel heissen «Stand».',
    'Open Auswerten: the first tab, the first chip and the title above the page all say «Stand»; the bar at the bottom still says «Heute» for the place.': 'Auswerten öffnen: Der erste Reiter, der erste Chip und der Titel über der Seite heissen alle «Stand»; die Leiste unten nennt den Ort weiter «Heute».',
    'Tap «Woche» and then «Stand» again: the page opens at the same address and the tab stays lit.': '«Woche» antippen und dann wieder «Stand»: Die Seite öffnet an derselben Adresse und der Reiter leuchtet.',
  },
};
