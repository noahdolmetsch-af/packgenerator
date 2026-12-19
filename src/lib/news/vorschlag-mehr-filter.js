// «Mehr Filter bei den Tourenvorschlägen» (Noah «1a und b» 17.12.2026, Skizze «Beste Tourenplanung», Baustein C)
export default {
  title: 'More filters for tour suggestions',
  lead: 'You can now narrow the tour suggestions by length, metres up, highest point, climbs and ground, and sort them in four more ways.',
  points: [
    { text: 'Under «More filters»: length, metres up, metres up per km, highest point, climbs (for example no climb steeper than 12 %) and ground (single trail, asphalt, gravel)', go: { href: '#/trips/vorschlaege', steps: [{ sel: '[data-vs-mass]' }], where: 'Trips › Dreams › Tour suggestions, in the filters; on a phone behind «Change ›».' } },
    { text: 'New orders: longest tour, most metres up, steepest on average, highest point', go: { href: '#/trips/vorschlaege', steps: [{ sel: '[data-vs-sport-btn="mtb"]' }, { sel: '[data-vs-sort]' }] } },
  ],
  small: [{ box: 'new', text: 'A step is taken back with a second tap; «Reset» clears all of them' }],
  test: ['Open Trips › Dreams › Tour suggestions, open the filters and «More filters», tap «Up to 20 km»: the number of tours that fit gets smaller.', 'Tap the same step again: the tours are back.'],
  since: [],
  de: {
    'More filters for tour suggestions': 'Mehr Filter bei den Tourenvorschlägen',
    'You can now narrow the tour suggestions by length, metres up, highest point, climbs and ground, and sort them in four more ways.': 'Du kannst die Tourenvorschläge jetzt nach Länge, Höhenmetern, höchstem Punkt, Anstiegen und Untergrund eingrenzen und auf vier weitere Arten sortieren.',
    'Under «More filters»: length, metres up, metres up per km, highest point, climbs (for example no climb steeper than 12 %) and ground (single trail, asphalt, gravel)': 'Unter «Mehr Filter»: Länge, Höhenmeter, Höhenmeter je km, höchster Punkt, Anstiege (zum Beispiel kein Anstieg steiler als 12 %) und Untergrund (Singletrail, Asphalt, Schotter)',
    'Trips › Dreams › Tour suggestions, in the filters; on a phone behind «Change ›».': 'Touren › Träume › Tourenvorschläge, bei den Filtern; am Handy hinter «Ändern ›».',
    'New orders: longest tour, most metres up, steepest on average, highest point': 'Neue Reihenfolgen: längste Tour, meiste Höhenmeter, im Schnitt am steilsten, höchster Punkt',
    'A step is taken back with a second tap; «Reset» clears all of them': 'Eine Stufe nimmst du mit einem zweiten Tipp zurück; «Zurücksetzen» löscht alle',
    'Open Trips › Dreams › Tour suggestions, open the filters and «More filters», tap «Up to 20 km»: the number of tours that fit gets smaller.': 'Öffne Touren › Träume › Tourenvorschläge, öffne die Filter und «Mehr Filter», tippe «Bis 20 km»: die Zahl der passenden Touren sinkt.',
    'Tap the same step again: the tours are back.': 'Tippe dieselbe Stufe nochmal: die Touren sind zurück.',
  },
};
