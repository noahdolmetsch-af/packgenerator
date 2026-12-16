// Meine Route wie ein Vorschlag (Noah «1 2 4 5» 16.12.2026, Ausbau der Routenplanung, Idee 1).
export default {
  title: 'Your own route gets the page of a suggestion',
  lead: 'Weather, light and places to eat for the route of your trip, not only for suggestions.',
  points: [
    { text: 'Under the route of a trip, «Weather, light and places to eat» opens its page: best start by weather, «Take a light», slippery kilometres after rain, places to eat for each day', go: { href: '#/pack', where: 'Plan › Route › Weather, light and places to eat.' } },
    { text: 'Ground and technique along the route come from OpenStreetMap, as for a suggestion', go: { href: '#/pack', where: 'Plan › Route › Weather, light and places to eat › Height and ground.' } },
  ],
  test: ['Open a trip that has a GPX route (Plan).', 'Under the map tap «Weather, light and places to eat».', 'The page shows the best start, the places to eat and, after a moment, the ground and the technique of your route.', 'Tap «Open the trip»: you are back at the trip.'],
  since: [],
  de: {
    'Your own route gets the page of a suggestion': 'Deine eigene Route bekommt die Seite eines Vorschlags',
    'Weather, light and places to eat for the route of your trip, not only for suggestions.': 'Wetter, Licht und Einkehr für die Route deiner Tour, nicht nur für Vorschläge.',
    'Under the route of a trip, «Weather, light and places to eat» opens its page: best start by weather, «Take a light», slippery kilometres after rain, places to eat for each day': 'Unter der Route einer Tour öffnet «Wetter, Licht und Einkehr» ihre Seite: bester Start nach Wetter, «Nimm Licht mit», rutschige Kilometer nach Regen, Einkehr je Tag.',
    'Plan › Route › Weather, light and places to eat.': 'Planen › Route › Wetter, Licht und Einkehr.',
    'Ground and technique along the route come from OpenStreetMap, as for a suggestion': 'Untergrund und Technik entlang der Route kommen aus OpenStreetMap, wie bei einem Vorschlag.',
    'Plan › Route › Weather, light and places to eat › Height and ground.': 'Planen › Route › Wetter, Licht und Einkehr › Höhe und Untergrund.',
    'Open a trip that has a GPX route (Plan).': 'Öffne eine Tour mit GPX-Route (Planen).',
    'Under the map tap «Weather, light and places to eat».': 'Tippe unter der Karte auf «Wetter, Licht und Einkehr».',
    'The page shows the best start, the places to eat and, after a moment, the ground and the technique of your route.': 'Die Seite zeigt den besten Start, die Einkehr und nach einem Moment Untergrund und Technik deiner Route.',
    'Tap «Open the trip»: you are back at the trip.': 'Tippe auf «Tour öffnen»: Du bist zurück bei der Tour.',
  },
};
