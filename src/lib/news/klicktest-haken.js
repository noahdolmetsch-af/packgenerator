// «Was bewirkt dieser Haken?» (Noah «2c» 21.12.2026, Thread «Auswerten und Trainingsfortschritt live prüfen»)
export default {
  title: 'What does a tick do the next morning?',
  lead: 'For every sport with enough ticks the app now shows what the next morning looked like after a day with a tick, against the days without: sleep, HRV, resting pulse and energy.',
  points: [
    { text: 'New card «What a tick of this sport goes with» on the page of every sport with at least 10 days with a tick and 10 mornings with a value', go: { href: '#/auswerten/sportjahr' } },
    { text: 'The same for all sports and rings together (also Sauna, cold water, meditation) in the closed group «What a tick does» under Good for you', go: { href: '#/me/wohl?offen=haken' } },
    { text: 'Every line shows the number of mornings and the middle half of the values; it is an observation, never a cause', go: { href: '#/me/wohl?offen=haken' } },
  ],
  small: [],
  test: [
    'Open Auswerten › Sports year and tap a sport you tick often: the card «What a tick of this sport goes with» shows sleep, HRV, resting pulse and energy of the morning after.',
    'Open Good for you and the group «What a tick does»: every sport with enough days has its own block; without enough days one quiet line says what is missing.',
  ],
  since: ['f.hakenwirkung'],
  ohneBild: 'The card is shown in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'What does a tick do the next morning?': 'Was bewirkt ein Haken am nächsten Morgen?',
    'For every sport with enough ticks the app now shows what the next morning looked like after a day with a tick, against the days without: sleep, HRV, resting pulse and energy.': 'Für jede Sportart mit genug Haken zeigt die App jetzt, wie der Morgen nach einem Tag mit Haken aussah, gegen die Tage ohne: Schlaf, HFV, Ruhepuls und Energie.',
    'New card «What a tick of this sport goes with» on the page of every sport with at least 10 days with a tick and 10 mornings with a value': 'Neue Karte «Was nach einem Haken dieser Sportart folgt» auf der Seite jeder Sportart mit mindestens 10 Tagen mit Haken und 10 Morgen mit einem Wert',
    'The same for all sports and rings together (also Sauna, cold water, meditation) in the closed group «What a tick does» under Good for you': 'Dasselbe für alle Sportarten und Ringe zusammen (auch Sauna, Kaltwasser, Meditation) in der zugeklappten Gruppe «Was ein Haken bewirkt» unter Gut tut',
    'Every line shows the number of mornings and the middle half of the values; it is an observation, never a cause': 'Jede Zeile zeigt die Zahl der Morgen und die mittlere Hälfte der Werte; es ist eine Beobachtung, nie eine Ursache',
    'Open Auswerten › Sports year and tap a sport you tick often: the card «What a tick of this sport goes with» shows sleep, HRV, resting pulse and energy of the morning after.': 'Öffne Auswerten › Sportjahr und tippe eine Sportart, die du oft abhakst: Die Karte «Was nach einem Haken dieser Sportart folgt» zeigt Schlaf, HFV, Ruhepuls und Energie des Morgens danach.',
    'Open Good for you and the group «What a tick does»: every sport with enough days has its own block; without enough days one quiet line says what is missing.': 'Öffne Gut tut und die Gruppe «Was ein Haken bewirkt»: Jede Sportart mit genug Tagen hat einen eigenen Block; ohne genug Tage sagt eine ruhige Zeile, was fehlt.',
  },
};
