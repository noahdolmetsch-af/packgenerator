// «Brunnen-Suche repariert» (Noah 13.12.2026, Bild): the search along the route asks the Swiss map server first
export default {
  title: 'Fountain search along the route works again',
  lead: 'The search for fountains and workshops along your route now asks the Swiss map server first, so it answers where the world servers are full.',
  points: [
    { text: 'On a tour with a route, under «Water and bike workshops on the way», tap «Search fountains and workshops»', go: { href: '#/pack', where: 'Shows on a tour that has a route (GPX).', steps: [{ sel: '[data-route-pois]' }] } },
    { text: 'A route in Switzerland is answered by the Swiss server first; the world servers are the back-up', go: { href: '#/pack', where: 'Shows on a tour that has a route (GPX).', steps: [{ sel: '[data-route-pois]' }] } },
  ],
  small: [],
  test: [
    'Open a tour with a route in Switzerland and scroll to «Water and bike workshops on the way».',
    'Tap «Search fountains and workshops»: after a few seconds the list of fountains, workshops and pumps appears.',
    'Switch off the internet and open the tour again: the list is still there.',
  ],
  since: [],
  de: {
    'Fountain search along the route works again': 'Die Brunnen-Suche an der Strecke geht wieder',
    'The search for fountains and workshops along your route now asks the Swiss map server first, so it answers where the world servers are full.': 'Die Suche nach Brunnen und Werkstätten an deiner Strecke fragt jetzt zuerst den Schweizer Kartendienst. So kommt eine Antwort, auch wenn die Dienste der ganzen Welt ausgelastet sind.',
    'On a tour with a route, under «Water and bike workshops on the way», tap «Search fountains and workshops»': 'Tippe bei einer Tour mit Strecke unter «Brunnen und Velo-Werkstätten an der Strecke» auf «Brunnen und Werkstätten suchen»',
    'Shows on a tour that has a route (GPX).': 'Steht bei einer Tour mit Strecke (GPX).',
    'A route in Switzerland is answered by the Swiss server first; the world servers are the back-up': 'Eine Strecke in der Schweiz beantwortet zuerst der Schweizer Dienst; die Dienste der ganzen Welt sind die Reserve',
    'Open a tour with a route in Switzerland and scroll to «Water and bike workshops on the way».': 'Öffne eine Tour mit Strecke in der Schweiz und scrolle zu «Brunnen und Velo-Werkstätten an der Strecke».',
    'Tap «Search fountains and workshops»: after a few seconds the list of fountains, workshops and pumps appears.': 'Tippe auf «Brunnen und Werkstätten suchen»: nach ein paar Sekunden erscheint die Liste mit Brunnen, Werkstätten und Pumpen.',
    'Switch off the internet and open the tour again: the list is still there.': 'Schalte das Internet aus und öffne die Tour noch einmal: die Liste ist weiterhin da.',
  },
};
