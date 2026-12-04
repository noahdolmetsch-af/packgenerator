// «Wetter-Seite klarer» (Noah 04.12.2026, Thread «Wetter-Seite verbessern»): the part «Now» in a better order, a smaller place card, a visible dry strip
export default {
  title: 'The weather page is clearer',
  lead: 'Today, the rain of the next hours and the hours come first. Snow, fog and height moved into their own card further down.',
  points: [
    { text: 'The place card is smaller: the name, «Change your home place» and the search in two lines', go: { href: '#/wetter', steps: [{ sel: '.wx-place' }] } },
    { text: 'Snow limit, fog limit and temperatures by height have their own card under «The next hours»', go: { href: '#/wetter', steps: [{ sel: '[data-wx-up]' }] } },
  ],
  small: [
    { box: 'new', text: 'A dry rain strip shows short bars instead of looking empty' },
    { box: 'fixed', text: 'One number when low and high are the same: «5 °C», not «5–5 °C»' },
    { box: 'new', text: 'The lake line in «Today» is gone; the lake card has it further down' },
  ],
  test: [
    'Open Weather: under «Today» come «Rain in the next 3 hours» and «The next hours», then «Snow, fog and height».',
    'On a dry day the strip of the next 3 hours shows a row of short bars.',
    'The place card shows the name and «Change your home place» in one line, the search under it.',
  ],
  since: [],
  de: {
    'The weather page is clearer': 'Die Wetter-Seite ist klarer',
    'Today, the rain of the next hours and the hours come first. Snow, fog and height moved into their own card further down.': 'Heute, der Regen der nächsten Stunden und die Stunden kommen zuerst. Schnee, Nebel und Höhe stehen in einer eigenen Karte weiter unten.',
    'The place card is smaller: the name, «Change your home place» and the search in two lines': 'Die Orts-Karte ist kleiner: Name, «Wohnort ändern» und die Suche in zwei Zeilen',
    'Snow limit, fog limit and temperatures by height have their own card under «The next hours»': 'Schneefallgrenze, Nebelgrenze und Temperaturen nach Höhe haben eine eigene Karte unter «Die nächsten Stunden»',
    'A dry rain strip shows short bars instead of looking empty': 'Ein trockener Regenstreifen zeigt kurze Balken, statt leer auszusehen',
    'One number when low and high are the same: «5 °C», not «5–5 °C»': 'Eine Zahl, wenn Tiefst- und Höchstwert gleich sind: «5 °C», nicht «5–5 °C»',
    'The lake line in «Today» is gone; the lake card has it further down': 'Die Seezeile in «Heute» ist weg; die Zürisee-Karte weiter unten hat sie',
    'Open Weather: under «Today» come «Rain in the next 3 hours» and «The next hours», then «Snow, fog and height».': 'Öffne Wetter: Unter «Heute» kommen «Regen in den nächsten 3 Stunden» und «Die nächsten Stunden», dann «Schnee, Nebel und Höhe».',
    'On a dry day the strip of the next 3 hours shows a row of short bars.': 'An einem trockenen Tag zeigt der Streifen der nächsten 3 Stunden eine Reihe kurzer Balken.',
    'The place card shows the name and «Change your home place» in one line, the search under it.': 'Die Orts-Karte zeigt den Namen und «Wohnort ändern» in einer Zeile, darunter die Suche.',
  },
};
