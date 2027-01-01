// «Versorgung an der Strecke», Noah 29.12.2026 «1d 2d»: die Brunnen-Karte der Tour findet auch Läden, Tankstellen und Essen und sagt, ob sie offen sind, wenn du ankommst
export default {
  title: 'Supplies along the route',
  lead: 'The card on your tour now finds shops, petrol stations and places to eat along the route too, and tells you whether they are open when you get there.',
  points: [
    { text: 'One search finds water, shops (supermarket, bakery, kiosk, village shop), petrol stations, places to eat (restaurant, café) and bike shops, in one list by km with five chips', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route.' } },
    { text: 'With a start day on the tour, every place with opening hours says «Open when you arrive» or «Closed when you arrive»', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route.' } },
    { text: 'The places also go into the shared list of the route: the race page, the stops and «Find a rest» show the same places, and what they found shows on the card', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route.' } },
  ],
  test: ['Open a tour with a GPX route and a start day, Plan › Route, and tap «Search supplies along the route».', 'Tap the chips «Shops», «Fuel stations» and «Food»: the list changes; a place with opening hours says whether it is open when you get there.'],
  since: [],
  de: {
    'Supplies along the route': 'Versorgung an der Strecke',
    'The card on your tour now finds shops, petrol stations and places to eat along the route too, and tells you whether they are open when you get there.': 'Die Karte deiner Tour findet jetzt auch Läden, Tankstellen und Essen entlang der Strecke und sagt dir, ob sie offen sind, wenn du ankommst.',
    'One search finds water, shops (supermarket, bakery, kiosk, village shop), petrol stations, places to eat (restaurant, café) and bike shops, in one list by km with five chips': 'Eine Suche findet Wasser, Läden (Supermarkt, Bäckerei, Kiosk, Dorfladen), Tankstellen, Essen (Restaurant, Café) und Velo-Werkstätten, in einer Liste nach km mit fünf Chips.',
    'Tours › a tour › Plan › Route › Supplies along the route.': 'Touren › eine Tour › Planen › Strecke › Versorgung an der Strecke.',
    'With a start day on the tour, every place with opening hours says «Open when you arrive» or «Closed when you arrive»': 'Mit einem Starttag der Tour sagt jeder Ort mit Öffnungszeiten «Offen, wenn du ankommst» oder «Zu, wenn du ankommst».',
    'The places also go into the shared list of the route: the race page, the stops and «Find a rest» show the same places, and what they found shows on the card': 'Die Orte kommen auch in die gemeinsame Liste der Strecke: Rennen, Stopps und «Rast suchen» zeigen dieselben Orte, und was sie fanden, steht in der Karte.',
    'Open a tour with a GPX route and a start day, Plan › Route, and tap «Search supplies along the route».': 'Öffne eine Tour mit GPX-Strecke und Starttag, Planen › Strecke, und tippe auf «Versorgung entlang der Strecke suchen».',
    'Tap the chips «Shops», «Fuel stations» and «Food»: the list changes; a place with opening hours says whether it is open when you get there.': 'Tippe auf die Chips «Läden», «Tankstellen» und «Essen»: Die Liste ändert sich; ein Ort mit Öffnungszeiten sagt, ob er offen ist, wenn du ankommst.',
  },
};
