// «Gefahrene Touren als Link» (Noah 27.12.2026, Thread «Karte «Datum vorbei» am Handy reparieren»): die Zahl öffnet alle, jede Tour «Ohne Datum planen»
export default {
  title: 'The number of ridden trips opens them all',
  lead: 'On Trips «19 trips ridden in 12 months» is a link to exactly those trips. Each one can be planned again without a date.',
  points: [
    { text: 'On Trips tap «n trips ridden in 12 months»: the list shows all of them, with no filter', go: { href: '#/trips', steps: [{ sel: '[data-ridden-go]' }] } },
    { text: 'In the menu ⋯ of a ridden trip: «Plan without a date» puts it back under «Planned» (packing list and debrief stay), «Not done» takes it out of your trips; both have Undo', go: { href: '#/trips', where: 'Trips › My trips: the menu ⋯ at the end of a row.' } },
  ],
  small: [],
  ohneBild: 'The number, the list and the menu are shown in the pictures of the pull request (390 and 1440×800); the news pictures need the fixture of ridden trips.',
  test: [
    'Open Trips and tap the number «n trips ridden in 12 months»: the list of those trips opens.',
    'Open the menu ⋯ of a row and tap «Plan without a date»: the trip stands under «Planned» without a date.',
    'Tap «Undo»: the trip is back in the list.',
  ],
  since: [],
  de: {
    'The number of ridden trips opens them all': 'Die Zahl der gefahrenen Touren öffnet sie alle',
    'On Trips «19 trips ridden in 12 months» is a link to exactly those trips. Each one can be planned again without a date.': 'Auf Touren ist «19 Touren gefahren in 12 Monaten» ein Link zu genau diesen Touren. Jede lässt sich ohne Datum neu planen.',
    'On Trips tap «n trips ridden in 12 months»: the list shows all of them, with no filter': 'Tippe auf Touren auf «n Touren gefahren in 12 Monaten»: Die Liste zeigt alle, ohne Filter',
    'In the menu ⋯ of a ridden trip: «Plan without a date» puts it back under «Planned» (packing list and debrief stay), «Not done» takes it out of your trips; both have Undo': 'Im Menü ⋯ einer gefahrenen Tour: «Ohne Datum planen» stellt sie wieder unter «Geplant» (Packliste und Rückblick bleiben), «Nicht gemacht» nimmt sie aus deinen Touren; beides mit Rückgängig',
    'Trips › My trips: the menu ⋯ at the end of a row.': 'Touren › Meine Touren: das Menü ⋯ am Ende einer Zeile.',
    'Open Trips and tap the number «n trips ridden in 12 months»: the list of those trips opens.': 'Öffne Touren und tippe auf die Zahl «n Touren gefahren in 12 Monaten»: Die Liste dieser Touren öffnet sich.',
    'Open the menu ⋯ of a row and tap «Plan without a date»: the trip stands under «Planned» without a date.': 'Öffne das Menü ⋯ einer Zeile und tippe auf «Ohne Datum planen»: Die Tour steht ohne Datum unter «Geplant».',
    'Tap «Undo»: the trip is back in the list.': 'Tippe auf «Rückgängig»: Die Tour ist wieder in der Liste.',
  },
};
