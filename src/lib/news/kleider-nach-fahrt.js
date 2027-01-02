// «Was hattest du an?» (Noah «1-5a» 01.01.2027, thread «Kleider nach der Fahrt erfassen»): Kleider nach der Fahrt erfassen
export default {
  title: 'What did you wear?',
  lead: 'After a ride you note your clothes straight from your wardrobe, what stayed in the bag and what you missed.',
  points: [
    {
      text: 'At the end of a bike ride in Training: «What did you wear?»',
      go: { href: '#/flow/alle', where: 'Open a bike ride in Training. The line «What did you wear?» stands at the end of the page.' },
    },
    {
      text: 'Swap a piece, mark what stayed in the bag as not used, and tap what you missed',
      go: { href: '#/flow/alle', where: 'On the page of the tour, part Gear: «What did you wear?» and «What did you miss?».' },
    },
  ],
  small: [{ box: 'new', text: 'In the wardrobe every piece says «5× along» and when it was last along' }],
  test: ['Open a bike ride in Training and tap «What did you wear?».', 'Tap a piece to swap it for another of the same place.', 'Under «What did you miss?» tap a piece that was not along.'],
  since: ['f.kleidernachfahrt'],
  de: {
    'What did you wear?': 'Was hattest du an?',
    'After a ride you note your clothes straight from your wardrobe, what stayed in the bag and what you missed.': 'Nach einer Fahrt hältst du deine Kleider fest, direkt aus deinem Kleiderschrank, dazu was in der Tasche blieb und was dir fehlte.',
    'At the end of a bike ride in Training: «What did you wear?»': 'Am Ende einer Radfahrt im Training: «Was hattest du an?»',
    'Open a bike ride in Training. The line «What did you wear?» stands at the end of the page.': 'Öffne im Training eine Radfahrt. Die Zeile «Was hattest du an?» steht am Ende der Seite.',
    'Swap a piece, mark what stayed in the bag as not used, and tap what you missed': 'Teil tauschen, was in der Tasche blieb als nicht gebraucht markieren und antippen, was du vermisst hast',
    'On the page of the tour, part Gear: «What did you wear?» and «What did you miss?».': 'Auf der Tour-Seite im Teil Gepäck: «Was hattest du an?» und «Was hast du vermisst?».',
    'In the wardrobe every piece says «5× along» and when it was last along': 'Im Kleiderschrank steht bei jedem Teil «5× dabei» und wann es zuletzt dabei war',
    'Open a bike ride in Training and tap «What did you wear?».': 'Öffne im Training eine Radfahrt und tippe auf «Was hattest du an?».',
    'Tap a piece to swap it for another of the same place.': 'Tippe ein Teil an und tausche es gegen ein anderes derselben Stelle.',
    'Under «What did you miss?» tap a piece that was not along.': 'Tippe unter «Was hast du vermisst?» ein Teil an, das nicht dabei war.',
  },
};
