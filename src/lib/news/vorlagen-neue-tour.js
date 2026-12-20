// «Packvorlagen einfach auffindbar», Schritt 2 (Noah 18.12.2026 «2a»): «Neue Tour» zeigt deine Vorlagen als erste Reihe, die passende mit einem Tipp
export default {
  title: 'Your templates in «New trip»',
  lead: 'Your saved templates now stand right under the sport when you plan a trip, and the one that fits the trip is named with one tap.',
  points: [
    { text: 'The row «Your templates» sits under «Sport», Standard first', go: { href: '#/trips', where: 'Trips › New trip: «Your templates» stands under «Sport» once a template is saved.' } },
    { text: '«Fits this trip» names the template with the same length, bike and night; «Take it» chooses it', go: { href: '#/trips', where: 'Trips › New trip: «Your templates» stands under «Sport» once a template is saved.' } },
  ],
  test: [
    'Open «New trip» with at least one template saved: «Your templates» stands under the sport.',
    'Under the row, tap «Take it» next to «Fits this trip»: the template is chosen and the packing list follows it.',
  ],
  since: [],
  de: {
    'Your templates in «New trip»': 'Deine Vorlagen in «Neue Tour»',
    'Your saved templates now stand right under the sport when you plan a trip, and the one that fits the trip is named with one tap.': 'Deine gespeicherten Vorlagen stehen beim Planen einer Tour gleich unter der Sportart, und die zur Tour passende ist mit einem Tipp gewählt.',
    'The row «Your templates» sits under «Sport», Standard first': 'Die Reihe «Deine Vorlagen» steht unter «Sportart», Standard zuerst',
    '«Fits this trip» names the template with the same length, bike and night; «Take it» chooses it': '«Passt zu dieser Tour» nennt die Vorlage mit gleicher Länge, gleichem Velo und gleicher Nacht; «Nehmen» wählt sie',
    'Open «New trip» with at least one template saved: «Your templates» stands under the sport.': 'Öffne «Neue Tour» mit mindestens einer gespeicherten Vorlage: «Deine Vorlagen» steht unter der Sportart.',
    'Under the row, tap «Take it» next to «Fits this trip»: the template is chosen and the packing list follows it.': 'Tippe unter der Reihe bei «Passt zu dieser Tour» auf «Nehmen»: Die Vorlage ist gewählt und die Packliste folgt ihr.',
    'Trips › New trip: «Your templates» stands under «Sport» once a template is saved.': 'Touren › Neue Tour: «Deine Vorlagen» steht unter «Sportart», sobald eine Vorlage gespeichert ist.',
  },
};
