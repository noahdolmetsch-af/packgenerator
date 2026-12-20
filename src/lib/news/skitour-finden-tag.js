// Skitour-Weg Fragen 1a und 2a (Noah 19.12.2026 «1-5a»): «Neue Skitour finden» oben, «Auch geplant», der Tag beim Anlegen
export default {
  title: 'Find a ski tour and choose its day',
  lead: 'The Skitouren page starts with finding a new tour and keeps every planned tour in sight; a new ski tour asks for its day first.',
  points: [
    { text: 'On Skitouren the button «Find a new ski tour» stands on top and leads to the ski suggestions', go: { href: '#/ski' } },
    { text: 'Under the next ski tour, «Also planned» lists every other planned ski tour with its day and climb', go: { href: '#/ski' } },
    { text: '«Plan as a ski tour» first asks for the day: tomorrow and the next weekend days, or another day; the tour is made only then', go: { href: '#/trips/vorschlaege/ski' } },
  ],
  small: [],
  test: [
    'Open Touren › Skitouren: on top stands «Find a new ski tour»; a tap opens the ski suggestions.',
    'Tap «Plan as a ski tour» on a route: a small window asks for the day; choose one and tap «Plan the ski tour».',
    'Back on Skitouren: a second planned tour shows under «Also planned» with its day.',
  ],
  since: [],
  de: {
    'Find a ski tour and choose its day': 'Skitour finden und ihren Tag wählen',
    'The Skitouren page starts with finding a new tour and keeps every planned tour in sight; a new ski tour asks for its day first.': 'Die Seite Skitouren beginnt mit dem Finden einer neuen Tour und zeigt jede geplante Tour; eine neue Skitour fragt zuerst nach ihrem Tag.',
    'On Skitouren the button «Find a new ski tour» stands on top and leads to the ski suggestions': 'Auf Skitouren steht oben der Knopf «Neue Skitour finden» und führt zu den Skitouren-Vorschlägen',
    'Under the next ski tour, «Also planned» lists every other planned ski tour with its day and climb': 'Unter der nächsten Skitour zeigt «Auch geplant» jede weitere geplante Skitour mit Tag und Aufstieg',
    '«Plan as a ski tour» first asks for the day: tomorrow and the next weekend days, or another day; the tour is made only then': '«Als Skitour planen» fragt zuerst nach dem Tag: morgen und die nächsten Wochenendtage oder ein anderer Tag; erst dann entsteht die Tour',
    'Open Touren › Skitouren: on top stands «Find a new ski tour»; a tap opens the ski suggestions.': 'Öffne Touren › Skitouren: Oben steht «Neue Skitour finden»; ein Tipp öffnet die Skitouren-Vorschläge.',
    'Tap «Plan as a ski tour» on a route: a small window asks for the day; choose one and tap «Plan the ski tour».': 'Tippe bei einer Route auf «Als Skitour planen»: Ein kleines Fenster fragt nach dem Tag; wähle einen und tippe auf «Skitour anlegen».',
    'Back on Skitouren: a second planned tour shows under «Also planned» with its day.': 'Zurück auf Skitouren: Eine zweite geplante Tour steht unter «Auch geplant» mit ihrem Tag.',
  },
};
