// «Runde für mich» fürs Mountainbike und mit Gipfel als Ziel (Noah «1 2 4 5» 16.12.2026, Ausbau der Routenplanung, Idee 4).
export default {
  title: 'Round for me: mountain bike and peaks',
  lead: 'Choose gravel or mountain bike, and let the round lead to a named peak.',
  points: [
    { text: 'New «How do you ride?» in the round window: gravel or mountain bike (the router then looks for trails)', go: { href: '#/trips/vorschlaege', where: 'Trip suggestions › Round for me › How do you ride?' } },
    { text: 'New «Where to?»: «To a peak» builds rounds that lead to a named peak around home and come back another way', go: { href: '#/trips/vorschlaege', where: 'Trip suggestions › Round for me › Where to?' } },
  ],
  test: ['Open Trip suggestions and tap «Round for me» (set your home first).', 'Under «How do you ride?» choose «Mountain bike» and under «Where to?» «To a peak».', 'Tap «Build rounds»: the app first looks for peaks, then builds up to six rounds one after the other.', 'Every card is named after its peak with its height, for example «Peak Bachtel, 1115 m».'],
  since: [],
  de: {
    'Round for me: mountain bike and peaks': 'Runde für mich: Mountainbike und Gipfel',
    'Choose gravel or mountain bike, and let the round lead to a named peak.': 'Wähle Gravel oder Mountainbike und lass die Runde zu einem Gipfel führen.',
    'New «How do you ride?» in the round window: gravel or mountain bike (the router then looks for trails)': 'Neu «Wie fährst du?» im Fenster der Runde: Gravel oder Mountainbike (der Router sucht dann Trails).',
    'Trip suggestions › Round for me › How do you ride?': 'Tourenvorschläge › Runde für mich › Wie fährst du?',
    'New «Where to?»: «To a peak» builds rounds that lead to a named peak around home and come back another way': 'Neu «Wohin?»: «Zu einem Gipfel» baut Runden zu einem Gipfel mit Namen rund um Zuhause, zurück geht es auf einem anderen Weg.',
    'Trip suggestions › Round for me › Where to?': 'Tourenvorschläge › Runde für mich › Wohin?',
    'Open Trip suggestions and tap «Round for me» (set your home first).': 'Öffne die Tourenvorschläge und tippe auf «Runde für mich» (lege vorher Zuhause fest).',
    'Under «How do you ride?» choose «Mountain bike» and under «Where to?» «To a peak».': 'Wähle unter «Wie fährst du?» «Mountainbike» und unter «Wohin?» «Zu einem Gipfel».',
    'Tap «Build rounds»: the app first looks for peaks, then builds up to six rounds one after the other.': 'Tippe auf «Runden bauen»: Die App sucht zuerst Gipfel und baut dann bis zu sechs Runden nacheinander.',
    'Every card is named after its peak with its height, for example «Peak Bachtel, 1115 m».': 'Jede Karte trägt den Namen ihres Gipfels mit Höhe, zum Beispiel «Gipfel Bachtel, 1115 m».',
  },
};
