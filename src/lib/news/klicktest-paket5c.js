// Klicktest «Ganze Tour-Reise», Paket 4 (5.3, 5.4): weit weg von der Strecke (Noah «einverstanden mit allem» 21.12.2026)
export default {
  title: 'Far from the route, the live map does not guess',
  lead: 'More than 500 m off the route the route numbers show a dash, and a line says how far away you are.',
  points: [
    { text: 'The numbers that belong to the route (km to go, arrival, height, next summit) show a dash when you are far from it, with a link «Navigate to the route»', go: { href: '#/live', where: 'Live map › start a ride away from the route: the line under the numbers.' } },
    { text: 'The tile says «Next summit» and the «Nearby» button steps aside while the pause card is open', go: { href: '#/live' } },
  ],
  small: [],
  test: [
    'Start a ride more than 500 m from the route: «km to go», arrival and the other route numbers show a dash; a line says how far away you are and offers «Navigate to the route».',
    'Ride onto the route: the numbers and the line are back. Pause the ride: the pause card is not covered by the «Nearby» button.',
  ],
  since: [],
  ohneBild: 'The pictures show the owner\'s ride; they lie in the thread and not in the public repository.',
  de: {
    'Far from the route, the live map does not guess': 'Weit weg von der Strecke rät die Live-Karte nicht',
    'More than 500 m off the route the route numbers show a dash, and a line says how far away you are.': 'Mehr als 500 m neben der Strecke zeigen die Streckenzahlen einen Strich, und eine Zeile sagt, wie weit du weg bist.',
    'The numbers that belong to the route (km to go, arrival, height, next summit) show a dash when you are far from it, with a link «Navigate to the route»': 'Die Zahlen, die zur Strecke gehören (km bis zum Ziel, Ankunft, Höhe, nächster Gipfel), zeigen einen Strich, wenn du weit weg bist, mit dem Link «Zur Strecke navigieren»',
    'Live map › start a ride away from the route: the line under the numbers.': 'Live-Karte › eine Fahrt abseits der Strecke starten: die Zeile unter den Zahlen.',
    'The tile says «Next summit» and the «Nearby» button steps aside while the pause card is open': 'Das Feld heisst «Nächster Gipfel», und die Taste «In der Nähe» weicht aus, solange die Pause-Karte offen ist',
    'Start a ride more than 500 m from the route: «km to go», arrival and the other route numbers show a dash; a line says how far away you are and offers «Navigate to the route».': 'Starte eine Fahrt mehr als 500 m von der Strecke weg: «km bis zum Ziel», Ankunft und die anderen Streckenzahlen zeigen einen Strich; eine Zeile sagt, wie weit du weg bist, und bietet «Zur Strecke navigieren» an.',
    'Ride onto the route: the numbers and the line are back. Pause the ride: the pause card is not covered by the «Nearby» button.': 'Fahre auf die Strecke: Die Zahlen sind zurück, die Zeile geht. Pausiere die Fahrt: Die Pause-Karte wird nicht von der Taste «In der Nähe» verdeckt.',
  },
};
