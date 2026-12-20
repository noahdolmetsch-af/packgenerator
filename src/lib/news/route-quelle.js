// Quelle und Link einer Route aus einem Ride-with-GPS-Link (Noah 17.12.2026, Baustein E der Tourenplanung)
export default {
  title: 'A route remembers where it came from',
  lead: 'A route you load from a Ride with GPS link keeps the link, and its page links back.',
  points: [
    { text: 'On the page of your own route, «Source: Ride with GPS» opens the route where you found it', go: { href: '#/trips', where: 'Open a trip, tap «Link from Ride with GPS» at «Route» and load a route; then open «Weather, light and places to eat» under its map.' } },
  ],
  small: [],
  test: ['Open a trip, go to «Route», tap «Link from Ride with GPS», paste a public route link and tap «Load».', 'Open «Weather, light and places to eat» under the map of the route.', 'The page has the button «Source: Ride with GPS»; tap it: the route opens in a new tab.'],
  since: [],
  de: {
    'A route remembers where it came from': 'Eine Route merkt sich, woher sie kommt',
    'A route you load from a Ride with GPS link keeps the link, and its page links back.': 'Eine Route, die du über einen Ride-with-GPS-Link holst, behält den Link, und ihre Seite verweist zurück.',
    'On the page of your own route, «Source: Ride with GPS» opens the route where you found it': 'Auf der Seite deiner eigenen Route öffnet «Quelle: Ride with GPS» die Route dort, wo du sie gefunden hast',
    'Open a trip, tap «Link from Ride with GPS» at «Route» and load a route; then open «Weather, light and places to eat» under its map.': 'Öffne eine Tour, tippe bei «Route» auf «Link von Ride with GPS» und lade eine Route; öffne dann unter ihrer Karte «Wetter, Licht und Einkehr».',
    'Open a trip, go to «Route», tap «Link from Ride with GPS», paste a public route link and tap «Load».': 'Öffne eine Tour, geh zu «Route», tippe auf «Link von Ride with GPS», füge den Link einer öffentlichen Route ein und tippe «Laden».',
    'Open «Weather, light and places to eat» under the map of the route.': 'Öffne unter der Karte der Route «Wetter, Licht und Einkehr».',
    'The page has the button «Source: Ride with GPS»; tap it: the route opens in a new tab.': 'Die Seite hat den Knopf «Quelle: Ride with GPS»; tippe ihn an: die Route öffnet sich in einem neuen Tab.',
  },
};
