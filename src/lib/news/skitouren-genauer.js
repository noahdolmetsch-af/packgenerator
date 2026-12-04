// «Skitouren-Vorschläge genauer» (Noah 04.12.2026 «1b 2a 3a 4a 5a»): your pace, your numbers, the mountain in numbers and a map of the suggestions
export default {
  title: 'Ski tour suggestions, more exact',
  lead: 'A map of the suggestions, the mountain in numbers and, once you have logged ski tours, the time at your own pace.',
  points: [
    { text: 'The new «Map of the suggestions» shows every suggestion as a pin; a tap shows the name, the way to the route and its line', go: { href: '#/trips/vorschlaege/ski', steps: [{ sel: '[data-sv-map]' }] } },
    { text: 'A route has a new box «On the mountain»: direction of the climb, the freezing level against the route and the snow depth of the weather model, all as numbers', go: { href: '#/trips/vorschlaege/sk-874', steps: [{ sel: '[data-sv-mtn]' }] } },
    { text: 'With two logged ski tours the route shows the time at your pace, and «Your numbers of the last days» sit beside it', go: { href: '#/trips/vorschlaege/ski', where: 'Shows after you have logged two ski tours with the climb and the time moving.' } },
  ],
  small: [{ box: 'new', text: 'The way to the start counts a little more time for a start high up the valley' }],
  test: ['Open Ski tours › «Tour suggestions» and tap «Map of the suggestions»: pins stand on the map; tap one and then «To the route».', 'On a route find the box «On the mountain»: it names the direction of the climb and says where the freezing level stands against the route.'],
  since: [],
  de: {
    'Ski tour suggestions, more exact': 'Skitouren-Vorschläge, genauer',
    'A map of the suggestions, the mountain in numbers and, once you have logged ski tours, the time at your own pace.': 'Eine Karte der Vorschläge, der Berg in Zahlen und, sobald du Skitouren erfasst hast, die Zeit in deinem eigenen Tempo.',
    'The new «Map of the suggestions» shows every suggestion as a pin; a tap shows the name, the way to the route and its line': 'Die neue «Karte der Vorschläge» zeigt jeden Vorschlag als Pin; ein Tipp zeigt den Namen, den Weg zur Route und ihre Linie',
    'A route has a new box «On the mountain»: direction of the climb, the freezing level against the route and the snow depth of the weather model, all as numbers': 'Eine Route hat einen neuen Kasten «Am Berg»: Richtung des Aufstiegs, die Nullgradgrenze im Vergleich zur Route und die Schneehöhe des Wettermodells, alles als Zahlen',
    'With two logged ski tours the route shows the time at your pace, and «Your numbers of the last days» sit beside it': 'Mit zwei erfassten Skitouren zeigt die Route die Zeit in deinem Tempo, daneben stehen «Deine Zahlen der letzten Tage»',
    'Shows after you have logged two ski tours with the climb and the time moving.': 'Erscheint, sobald du zwei Skitouren mit Aufstieg und Zeit in Bewegung erfasst hast.',
    'The way to the start counts a little more time for a start high up the valley': 'Die Anfahrt rechnet bei einem Start hoch im Tal etwas mehr Zeit',
    'Open Ski tours › «Tour suggestions» and tap «Map of the suggestions»: pins stand on the map; tap one and then «To the route».': 'Öffne Skitouren › «Tourenvorschläge» und tippe «Karte der Vorschläge»: Pins stehen auf der Karte; tippe einen und dann «Zur Route».',
    'On a route find the box «On the mountain»: it names the direction of the climb and says where the freezing level stands against the route.': 'Finde bei einer Route den Kasten «Am Berg»: Er nennt die Richtung des Aufstiegs und sagt, wo die Nullgradgrenze im Vergleich zur Route liegt.',
  },
};
