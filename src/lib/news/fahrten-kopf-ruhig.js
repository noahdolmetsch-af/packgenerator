// Impeccable-Test «Touren» 24.12.2026 (Noah «1-5a», Punkt 2): Kopf der Fahrten ruhiger, Zeitraum als Auswahlfeld, «Mehr» statt zweiter Chip-Reihe
export default {
  title: 'Rides: a calmer head',
  lead: 'On «Rides» the view, the period and «More» stand in one row. The second row of chips (Collection wall, Heatmap, New ground …) is gone; «More» leads to all of them.',
  points: [
    { text: 'The period (12 months, year, All) is a small choice in the row of the view, so the first trip stands higher', go: { href: '#/debrief', where: 'Trips › Rides, under the title.' } },
    { text: '«More» replaces the second row of chips and leads to Collection wall, Heatmap, New ground and the others', go: { href: '#/debrief/mehr', where: 'Trips › Rides › More.' } },
  ],
  small: [{ box: 'fixed', text: 'Rides: view, period and More in one row' }],
  test: [
    'Open Trips › Rides: under the title one row has the view, the period and «More»; no second row of chips.',
    'Choose «All» in the period: the numbers cover all years. Tap «More»: the page lists Collection wall, Heatmap and the others.',
  ],
  since: [],
  de: {
    'Rides: a calmer head': 'Fahrten: ein ruhigerer Kopf',
    'On «Rides» the view, the period and «More» stand in one row. The second row of chips (Collection wall, Heatmap, New ground …) is gone; «More» leads to all of them.': 'Auf «Fahrten» stehen Ansicht, Zeitraum und «Mehr» in einer Zeile. Die zweite Chip-Reihe (Sammel-Wand, Heatmap, Neuland …) ist weg; «Mehr» führt zu allen.',
    'The period (12 months, year, All) is a small choice in the row of the view, so the first trip stands higher': 'Der Zeitraum (12 Monate, Jahr, Alle) ist ein kleines Auswahlfeld in der Zeile der Ansicht, so steht die erste Fahrt höher',
    'Trips › Rides, under the title.': 'Touren › Fahrten, unter dem Titel.',
    '«More» replaces the second row of chips and leads to Collection wall, Heatmap, New ground and the others': '«Mehr» ersetzt die zweite Chip-Reihe und führt zu Sammel-Wand, Heatmap, Neuland und den anderen',
    'Trips › Rides › More.': 'Touren › Fahrten › Mehr.',
    'Rides: view, period and More in one row': 'Fahrten: Ansicht, Zeitraum und Mehr in einer Zeile',
    'Open Trips › Rides: under the title one row has the view, the period and «More»; no second row of chips.': 'Öffne Touren › Fahrten: Unter dem Titel hat eine Zeile die Ansicht, den Zeitraum und «Mehr»; keine zweite Chip-Reihe.',
    'Choose «All» in the period: the numbers cover all years. Tap «More»: the page lists Collection wall, Heatmap and the others.': 'Wähle «Alle» beim Zeitraum: Die Zahlen gelten für alle Jahre. Tippe auf «Mehr»: Die Seite führt Sammel-Wand, Heatmap und die anderen auf.',
  },
};
