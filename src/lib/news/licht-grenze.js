// Reparatur zu «La Gloria live durchgeklickt» (Paket 2): die 16-Stunden-Grenze beim Licht gilt nur bei Touren mit mehreren Tagen.
export default {
  title: 'A night ride keeps its light',
  lead: 'The light of a tour is counted again for a single long night ride; only a day of more than 16 hours in a tour of several days is left out.',
  points: [
    {
      text: 'A night ride in one stretch shows its dark hours and the battery of your lights again',
      go: { href: '#/pack' },
    },
  ],
  small: [],
  test: [
    'Open a tour of one day with 20 riding hours that starts in the evening: the card of the sky shows «Dark on this tour» and your lights.',
    'Open a race tour with a goal of two days and 290 km: no light card for the day of 21 hours, «Give the tour more days» instead.',
  ],
  since: [],
  de: {
    'A night ride keeps its light': 'Eine Nachtfahrt behält ihr Licht',
    'The light of a tour is counted again for a single long night ride; only a day of more than 16 hours in a tour of several days is left out.': 'Das Licht einer Tour wird für eine einzelne lange Nachtfahrt wieder gezählt; nur ein Tag über 16 Stunden in einer Tour mit mehreren Tagen bleibt draussen.',
    'A night ride in one stretch shows its dark hours and the battery of your lights again': 'Eine Nachtfahrt in einem Stück zeigt ihre Dunkelstunden und den Akku deiner Lichter wieder',
    'Open a tour of one day with 20 riding hours that starts in the evening: the card of the sky shows «Dark on this tour» and your lights.': 'Eine Tour von einem Tag mit 20 Fahrstunden öffnen, die am Abend beginnt: Die Himmelskarte zeigt «Dunkel auf dieser Tour» und deine Lichter.',
    'Open a race tour with a goal of two days and 290 km: no light card for the day of 21 hours, «Give the tour more days» instead.': 'Eine Rennen-Tour mit Ziel von zwei Tagen und 290 km öffnen: Keine Lichtkarte für den Tag von 21 Stunden, dafür «Gib der Tour mehr Tage».',
  },
};
