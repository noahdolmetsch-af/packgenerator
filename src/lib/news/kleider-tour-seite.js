// «Kleider einer Tour» (Noah 29.12.2026 «1c 2a 3a 4a», Impeccable-Test Kleider): die Kleider-Seite einer Tour beginnt mit dem, was die Tour braucht.
export default {
  title: 'The wardrobe page of a trip starts with the trip',
  lead: 'Under the trip band one line says how many clothes the trip has and whether the onion covers it. «To sort» and «Tidy up» now follow the layers. A ski tour opens on its own clothes.',
  points: [
    { text: 'New line «On this trip: 24 pieces of clothing · Onion: fits» (or «Gap: Hands», a tap shows that place)', go: { href: '#/pack', where: 'Tours › a tour › Plan › Packing list › On me › Wardrobe.' } },
    { text: '«To sort» and «Tidy up» stand after the layers on the page of a trip, the second piece of a pair is listed only once', go: { href: '#/pack', where: 'Tours › a tour › Plan › Packing list › On me › Wardrobe.' } },
    { text: 'A ski tour opens on «Ski» with its own clothes, shows the freezing level, and its swap offers only ski clothes', go: { href: '#/ski', where: 'Ski tours › a ski tour › Pack › On me › Wardrobe.' } },
    { text: 'A cancelled tour says so in the band; «What do I wear today?» is gone from the page of a trip', go: null },
  ],
  test: ['Open a tour on the packing list, tap «Wardrobe» in the card «On me».', 'Under «For your trip» read the line «On this trip …»; «To sort» comes after the layers.'],
  since: [],
  de: {
    'The wardrobe page of a trip starts with the trip': 'Die Kleider-Seite einer Tour beginnt mit der Tour',
    'Under the trip band one line says how many clothes the trip has and whether the onion covers it. «To sort» and «Tidy up» now follow the layers. A ski tour opens on its own clothes.': 'Unter dem Tourband sagt eine Zeile, wie viele Kleider die Tour hat und ob die Zwiebel reicht. «Noch einordnen» und «Aufräumen» stehen jetzt nach den Schichten. Eine Skitour öffnet bei ihren eigenen Kleidern.',
    'New line «On this trip: 24 pieces of clothing · Onion: fits» (or «Gap: Hands», a tap shows that place)': 'Neue Zeile «Auf dieser Tour: 24 Kleider · Zwiebel: passt» (oder «Lücke: Hände», ein Tipp zeigt die Stelle)',
    '«To sort» and «Tidy up» stand after the layers on the page of a trip, the second piece of a pair is listed only once': '«Noch einordnen» und «Aufräumen» stehen auf der Seite einer Tour nach den Schichten, das zweite Teil eines Paars steht nur einmal da',
    'A ski tour opens on «Ski» with its own clothes, shows the freezing level, and its swap offers only ski clothes': 'Eine Skitour öffnet bei «Ski» mit ihren eigenen Kleidern, zeigt die Nullgradgrenze, und ihr Tauschen bietet nur Skikleider an',
    'A cancelled tour says so in the band; «What do I wear today?» is gone from the page of a trip': 'Eine abgesagte Tour sagt es im Band; «Was ziehe ich heute an?» ist von der Seite einer Tour weg',
    'Tours › a tour › Plan › Packing list › On me › Wardrobe.': 'Touren › eine Tour › Planen › Packliste › Am Körper › Kleiderschrank.',
    'Ski tours › a ski tour › Pack › On me › Wardrobe.': 'Skitouren › eine Skitour › Packen › Am Körper › Kleiderschrank.',
    'Open a tour on the packing list, tap «Wardrobe» in the card «On me».': 'Öffne eine Tour auf der Packliste und tippe in der Karte «Am Körper» auf «Kleiderschrank».',
    'Under «For your trip» read the line «On this trip …»; «To sort» comes after the layers.': 'Unter «Für deine Tour» steht die Zeile «Auf dieser Tour …»; «Noch einordnen» kommt nach den Schichten.',
  },
};
