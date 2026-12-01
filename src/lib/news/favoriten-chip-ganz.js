// Favourites chips (Gesamttest night run 01.12.2026, «never cut off», Block 1): a chip is as wide as its words, so «Emergency: show my location» is no longer cut at 390 px
export default {
  title: 'Favourites in full',
  lead: 'The chips of your favourites on Today show their whole name on a phone, also «Emergency: show my location».',
  points: [
    {
      text: 'A favourite chip is as wide as its name; the row still swipes sideways',
      go: { href: '#/', where: 'Shows in the row of favourites on Today.' },
    },
  ],
  test: [
    'On a phone open Today and pin «Emergency: show my location» as a favourite (small star on its card, or «Change favourites»).',
    'In the row of favourites the chip shows its whole name with no «…»; swipe the row sideways to reach the chips beyond the edge.',
  ],
  since: [],
  de: {
    'Favourites in full': 'Favoriten ganz lesbar',
    'The chips of your favourites on Today show their whole name on a phone, also «Emergency: show my location».': 'Die Chips deiner Favoriten auf Heute zeigen am Handy ihren ganzen Namen, auch «Notfall: meinen Standort zeigen».',
    'A favourite chip is as wide as its name; the row still swipes sideways': 'Ein Favoriten-Chip ist so breit wie sein Name; die Zeile lässt sich weiter seitlich wischen',
    'Shows in the row of favourites on Today.': 'Steht in der Favoriten-Zeile auf Heute.',
    'On a phone open Today and pin «Emergency: show my location» as a favourite (small star on its card, or «Change favourites»).': 'Öffne am Handy Heute und merke dir «Notfall: meinen Standort zeigen» als Favorit (kleiner Stern an seiner Karte oder «Favoriten ändern»).',
    'In the row of favourites the chip shows its whole name with no «…»; swipe the row sideways to reach the chips beyond the edge.': 'In der Favoriten-Zeile zeigt der Chip seinen ganzen Namen ohne «…»; wische die Zeile seitlich, um die Chips hinter dem Rand zu erreichen.',
  },
};
