// Repair after the full test of 24.12.2026: the filters of «All activities» named two watch workouts with the raw English types
export default {
  title: 'All activities: German names for watch workouts',
  lead: 'In the filters of «All activities», a workout that only your watch knows now carries the name the watch wrote.',
  points: [
    { text: 'Instead of «SWIMMING» and «ROWING_MACHINE» the filters say «Schwimmen» and «Rudergerät»', go: { href: '#/flow/alle', where: 'the row of filter chips under the search.' } },
  ],
  test: [
    'Open All activities and look at the filter chips under the search: no chip is written in capital letters with an underscore.',
    'Tap the chip of a watch sport, for example «Schwimmen»: the table shows only those workouts.',
  ],
  ohneBild: 'A label in an existing chip; no picture needed.',
  de: {
    'A label in an existing chip; no picture needed.': 'Eine Beschriftung in einem bestehenden Chip; kein Bild nötig.',
    'All activities: German names for watch workouts': 'Alle Aktivitäten: deutsche Namen für Uhr-Trainings',
    'In the filters of «All activities», a workout that only your watch knows now carries the name the watch wrote.': 'In den Filtern von «Alle Aktivitäten» trägt ein Training, das nur deine Uhr kennt, jetzt den Namen, den die Uhr geschrieben hat.',
    'Instead of «SWIMMING» and «ROWING_MACHINE» the filters say «Schwimmen» and «Rudergerät»': 'Statt «SWIMMING» und «ROWING_MACHINE» steht in den Filtern «Schwimmen» und «Rudergerät»',
    'the row of filter chips under the search.': 'die Reihe der Filter unter der Suche.',
    'Open All activities and look at the filter chips under the search: no chip is written in capital letters with an underscore.': 'Öffne Alle Aktivitäten und sieh die Filter unter der Suche an: kein Filter ist in Grossbuchstaben mit Unterstrich geschrieben.',
    'Tap the chip of a watch sport, for example «Schwimmen»: the table shows only those workouts.': 'Tippe auf den Filter einer Uhr-Sportart, zum Beispiel «Schwimmen»: Die Tabelle zeigt nur diese Trainings.',
  },
};
