// Klicktest «Ganze Tour-Reise», 2.4 (mit 2.5 Wetter am Wunschtag, aus PR 2654 hier eingefaltet, weil beide in einem Merge kamen): Touren nebeneinander vergleichen (Noah «c) Beides» 22.12.2026)
export default {
  title: 'Compare tours and see the weather of your day',
  lead: 'Mark two or three tour suggestions and see length, climb, time, journey, new ground and weather in one small table.',
  points: [
    { text: '«Compare» in the ⋯ of a tour suggestion, in the list and on your kept list; a bar opens the table', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions, ⋯ on a card › Compare; then «Compare» in the bar above the list.' } },
    { text: 'A line like «Sat 26.12.: dry, 3 to 7 °C, light wind» on every suggestion and in its detail', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions, line under the tour details; with the chip «Weather?» it follows your day.' } },
  ],
  small: [],
  test: [
    'Open the tour suggestions, tap the ⋯ of a card and choose «Compare»; do the same on a second card.',
    'Tap «Compare» in the bar: a table shows both tours side by side; «Take out» removes one.',
    'Tap «Tomorrow» in the filter «Weather?»: the day in the weather line of each tour changes to tomorrow.',
  ],
  since: [],
  ohneBild: 'The pictures use the public tour suggestions and an invented forecast; the thread has them.',
  de: {
    'Compare tours and see the weather of your day': 'Touren vergleichen und das Wetter deines Tages sehen',
    'Mark two or three tour suggestions and see length, climb, time, journey, new ground and weather in one small table.': 'Markiere zwei oder drei Tourenvorschläge und sieh Länge, Anstieg, Zeit, Anreise, Neuland und Wetter in einer kleinen Tabelle.',
    '«Compare» in the ⋯ of a tour suggestion, in the list and on your kept list; a bar opens the table': '«Vergleichen» im ⋯ eines Tourenvorschlags, in der Liste und in deiner Merkliste; eine Leiste öffnet die Tabelle',
    'Tour suggestions, ⋯ on a card › Compare; then «Compare» in the bar above the list.': 'Tourenvorschläge, ⋯ an einer Karte › Vergleichen; dann «Vergleichen» in der Leiste über der Liste.',
    'Open the tour suggestions, tap the ⋯ of a card and choose «Compare»; do the same on a second card.': 'Öffne die Tourenvorschläge, tippe das ⋯ einer Karte und wähle «Vergleichen»; mache dasselbe bei einer zweiten Karte.',
    'A line like «Sat 26.12.: dry, 3 to 7 °C, light wind» on every suggestion and in its detail': 'Eine Zeile wie «Sa. 26.12.: trocken, 3 bis 7 °C, Wind schwach» bei jedem Vorschlag und in seinem Detail',
    'Tour suggestions, line under the tour details; with the chip «Weather?» it follows your day.': 'Tourenvorschläge, Zeile unter den Angaben der Tour; mit dem Chip «Wetter?» folgt sie deinem Tag.',
    'Tap «Tomorrow» in the filter «Weather?»: the day in the weather line of each tour changes to tomorrow.': 'Tippe im Filter «Wetter?» auf «Morgen»: Der Tag in der Wetter-Zeile jeder Tour wechselt auf morgen.',
    'Tap «Compare» in the bar: a table shows both tours side by side; «Take out» removes one.': 'Tippe in der Leiste auf «Vergleichen»: Eine Tabelle zeigt beide Touren nebeneinander; «Herausnehmen» nimmt eine heraus.',
  },
};
