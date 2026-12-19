// Nachtlauf 05.12.2026, Fund 2: auf dem Packtag zählte ein zweiter schneller Tipp auf eine andere Zeile nicht
export default {
  title: 'Packing day: a quick second tap on another row counts',
  lead: 'Two quick taps on two different rows now tick both rows; only a second tap on the same row right after the first still counts once.',
  points: [{ text: 'Packing day: two quick taps on two different rows tick both; a double tap on one row still ticks it once', go: { href: '#/pack?day', where: 'Open the packing day of a tour with an open bag and tap the first open row.' } }],
  small: [],
  test: [
    'Open the packing day of a tour with an open bag and tap the first open row.',
    'A moment later (under half a second) tap the next open row: both rows are ticked.',
    'Tap one row twice in a row very quickly: it is ticked once, not unticked again.',
  ],
  since: [],
  ohneBild: 'nothing looks different, only a tap that was swallowed before now counts',
  de: {
    'Packing day: a quick second tap on another row counts': 'Packtag: Ein schneller zweiter Tipp auf eine andere Zeile zählt',
    'Two quick taps on two different rows now tick both rows; only a second tap on the same row right after the first still counts once.': 'Zwei schnelle Tipps auf zwei verschiedene Zeilen haken jetzt beide ab; nur ein zweiter Tipp auf dieselbe Zeile gleich nach dem ersten zählt weiter einmal.',
    'Packing day: two quick taps on two different rows tick both; a double tap on one row still ticks it once': 'Packtag: Zwei schnelle Tipps auf zwei verschiedene Zeilen haken beide ab; ein Doppeltipp auf eine Zeile hakt sie weiter einmal ab',
    'Open the packing day of a tour with an open bag and tap the first open row.': 'Öffne den Packtag einer Tour mit einer offenen Tasche und tippe auf die erste offene Zeile.',
    'A moment later (under half a second) tap the next open row: both rows are ticked.': 'Einen Moment später (unter einer halben Sekunde) tippe auf die nächste offene Zeile: Beide Zeilen sind abgehakt.',
    'Tap one row twice in a row very quickly: it is ticked once, not unticked again.': 'Tippe eine Zeile sehr schnell zweimal hintereinander an: Sie ist einmal abgehakt, nicht wieder abgewählt.',
  },
};
