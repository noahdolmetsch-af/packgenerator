// Reparatur nach PR 2618: «Kein Wetter» bleibt, die Vorbelegung nach dem Monat ist still (22.12.2026)
export default {
  title: 'No weather stays no weather',
  lead: 'A weather you choose yourself is never replaced by the month, and the month fills in without an Undo line.',
  points: [
    { text: 'If you choose «No weather» (or any weather) for a tour, the app keeps it; the weather of the month only fills an empty field', go: { href: '#/pack', where: 'A bike tour › Plan, weather chips.' } },
  ],
  small: [],
  test: [
    'Create a bike tour and tap «No weather»: the tour says «No weather set» and stays that way.',
    'Create a tour without choosing weather: it gets the weather of its month and shows no «Undo» line for it.',
  ],
  since: [],
  ohneBild: 'A repair without a new picture; the page looks the same.',
  de: {
    'No weather stays no weather': 'Kein Wetter bleibt kein Wetter',
    'A weather you choose yourself is never replaced by the month, and the month fills in without an Undo line.': 'Ein Wetter, das du selbst wählst, ersetzt der Monat nie, und der Monat füllt es ohne Rückgängig-Zeile ein.',
    'If you choose «No weather» (or any weather) for a tour, the app keeps it; the weather of the month only fills an empty field': 'Wählst du für eine Tour «Kein Wetter» (oder ein Wetter), behält die App es; das Wetter des Monats füllt nur ein leeres Feld',
    'A bike tour › Plan, weather chips.': 'Eine Velotour › Planen, Wetter-Chips.',
    'Create a bike tour and tap «No weather»: the tour says «No weather set» and stays that way.': 'Lege eine Velotour an und tippe «Kein Wetter»: Die Tour zeigt «Kein Wetter gesetzt» und bleibt so.',
    'Create a tour without choosing weather: it gets the weather of its month and shows no «Undo» line for it.': 'Lege eine Tour ohne Wetterwahl an: Sie bekommt das Wetter ihres Monats und zeigt dafür keine «Rückgängig»-Zeile.',
  },
};
