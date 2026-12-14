// «Ein Traum steht nur einmal» (Noah «3a» 13.12.2026, Thread «Träume und Wünsche auffindbar machen»): Reparatur, ein Traum stand doppelt in der Liste
export default {
  title: 'A dream stands only once',
  lead: 'The same dream no longer shows twice in the list «Dreams, wishlist, ideas».',
  points: [
    { text: 'A dream with the same words, also from two places, shows as one row and counts once', go: { href: '#/me/ideen', where: 'Me › Dreams, wishlist, ideas.' } },
    { text: 'On Tours › Dreams an idea of the month that is already a dream makes no second one', go: { href: '#/trips/dreams', where: 'Tours › Dreams: «Fits now», button «As a dream».' } },
  ],
  small: [],
  test: [
    'Open Tours › Dreams. Under «Fits now» tap «As a dream» on an idea, then tap it once more: the page says it is already one of your dreams.',
    'Open Me › Dreams, wishlist, ideas: the dream stands once.',
  ],
  since: [],
  de: {
    'A dream stands only once': 'Ein Traum steht nur einmal',
    'The same dream no longer shows twice in the list «Dreams, wishlist, ideas».': 'Derselbe Traum steht nicht mehr doppelt in der Liste «Träume, Wunschliste, Ideen».',
    'A dream with the same words, also from two places, shows as one row and counts once': 'Ein Traum mit denselben Worten, auch aus zwei Orten, steht als eine Zeile da und zählt einmal',
    'Me › Dreams, wishlist, ideas.': 'Ich › Träume, Wunschliste, Ideen.',
    'On Tours › Dreams an idea of the month that is already a dream makes no second one': 'Auf Touren › Träume macht eine Idee des Monats, die schon ein Traum ist, keinen zweiten',
    'Tours › Dreams: «Fits now», button «As a dream».': 'Touren › Träume: «Passt jetzt», Knopf «Als Traum».',
    'Open Tours › Dreams. Under «Fits now» tap «As a dream» on an idea, then tap it once more: the page says it is already one of your dreams.': 'Öffne Touren › Träume. Tippe unter «Passt jetzt» bei einer Idee auf «Als Traum» und gleich nochmal: die Seite sagt, dass es schon einer deiner Träume ist.',
    'Open Me › Dreams, wishlist, ideas: the dream stands once.': 'Öffne Ich › Träume, Wunschliste, Ideen: der Traum steht einmal da.',
  },
};
