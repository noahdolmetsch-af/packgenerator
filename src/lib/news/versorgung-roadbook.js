// «Roadbook-Orte auf der Versorgungs-Karte», Noah 31.12.2026 «a) ja»: Läden, Bars, Brunnen und Velo-Läden mit Zeiten aus dem eingelesenen Roadbook stehen auf der Karte der Tour
export default {
  title: 'Road book places on the supplies card',
  lead: 'Shops, bars, water fountains and bike shops that the organisers list in the road book now show on the supplies card of the tour, with their opening hours.',
  points: [
    { text: 'After «Read road book» the supplies card also lists the road book places (shops, places to eat, fountains, bike shops) marked «From the road book»; the gaps, the map and the profile count them too', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route.' } },
    { text: 'A place that OpenStreetMap knows too stays one place; the road book only adds opening hours that OpenStreetMap does not have («Hours from the road book»)', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route.' } },
  ],
  test: ['Read the road book of a race (Plan › Route › Read road book) and tick the places.', 'Search the supplies along the route: the road book places appear with «From the road book», and the opening hours count against your arrival time.'],
  since: [],
  de: {
    'Road book places on the supplies card': 'Roadbook-Orte auf der Versorgungs-Karte',
    'Shops, bars, water fountains and bike shops that the organisers list in the road book now show on the supplies card of the tour, with their opening hours.': 'Läden, Bars, Brunnen und Velo-Läden, die die Veranstalter im Roadbook nennen, stehen jetzt mit ihren Öffnungszeiten auf der Versorgungs-Karte der Tour.',
    'After «Read road book» the supplies card also lists the road book places (shops, places to eat, fountains, bike shops) marked «From the road book»; the gaps, the map and the profile count them too': 'Nach «Roadbook einlesen» listet die Versorgungs-Karte auch die Roadbook-Orte (Läden, Essen, Brunnen, Velo-Läden) mit dem Vermerk «Aus dem Roadbook»; Lücken, Karte und Profil zählen sie mit.',
    'A place that OpenStreetMap knows too stays one place; the road book only adds opening hours that OpenStreetMap does not have («Hours from the road book»)': 'Ein Ort, den auch OpenStreetMap kennt, bleibt ein Ort; das Roadbook ergänzt nur Öffnungszeiten, die OpenStreetMap nicht hat («Zeiten aus dem Roadbook»).',
    'Read the road book of a race (Plan › Route › Read road book) and tick the places.': 'Lies das Roadbook eines Rennens ein (Planen › Strecke › Roadbook einlesen) und hake die Orte an.',
    'Search the supplies along the route: the road book places appear with «From the road book», and the opening hours count against your arrival time.': 'Suche die Versorgung entlang der Strecke: Die Roadbook-Orte erscheinen mit «Aus dem Roadbook», und die Öffnungszeiten werden gegen deine Ankunftszeit geprüft.',
  },
};
