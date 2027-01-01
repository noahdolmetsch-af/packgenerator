// «Strecke ohne Versorgung», Noah 29.12.2026 «4d»: die Karte «Versorgung an der Strecke» nennt Strecken ohne Wasser, Laden und Tankstelle und sagt, ob deine Flaschen reichen; das Höhenprofil färbt sie
export default {
  title: 'Stretches without supplies',
  lead: 'The supplies card now names the long stretches without water, shop or petrol station, and says whether your bottles last through them.',
  points: [
    { text: 'The card names the longest stretch without water, an open shop or a petrol station, with the riding time and the water you need against what your bottles hold', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route.' } },
    { text: 'The elevation profile draws every such stretch of 15 km or more as a band, in red where your bottles do not last', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Elevation profile.' } },
    { text: 'The bottles are those of your fuel plan (number and litres, also per tour); a shop that is closed when you arrive does not count', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route.' } },
  ],
  test: ['Open a tour with a GPX route, Plan › Route, and tap «Search supplies along the route».', 'Read the line «Longest stretch without water, shop or petrol station» under the number of places; the profile above shows the same stretch as a band.', 'Under Fuel plan set one small bottle for this tour: the line turns into a warning and the band turns red.'],
  since: [],
  de: {
    'Stretches without supplies': 'Strecken ohne Versorgung',
    'The supplies card now names the long stretches without water, shop or petrol station, and says whether your bottles last through them.': 'Die Versorgungs-Karte nennt jetzt die langen Strecken ohne Wasser, Laden oder Tankstelle und sagt, ob deine Flaschen dort reichen.',
    'The card names the longest stretch without water, an open shop or a petrol station, with the riding time and the water you need against what your bottles hold': 'Die Karte nennt die längste Strecke ohne Wasser, offenen Laden oder Tankstelle, mit Fahrzeit und dem Wasser, das du brauchst, gegen das, was deine Flaschen fassen.',
    'Tours › a tour › Plan › Route › Supplies along the route.': 'Touren › eine Tour › Planen › Strecke › Versorgung an der Strecke.',
    'The elevation profile draws every such stretch of 15 km or more as a band, in red where your bottles do not last': 'Das Höhenprofil zeichnet jede solche Strecke ab 15 km als Band, rot dort, wo deine Flaschen nicht reichen.',
    'Tours › a tour › Plan › Route › Elevation profile.': 'Touren › eine Tour › Planen › Strecke › Höhenprofil.',
    'The bottles are those of your fuel plan (number and litres, also per tour); a shop that is closed when you arrive does not count': 'Die Flaschen sind die deines Verpflegungsplans (Zahl und Liter, auch je Tour); ein Laden, der zu ist, wenn du ankommst, zählt nicht.',
    'Open a tour with a GPX route, Plan › Route, and tap «Search supplies along the route».': 'Öffne eine Tour mit GPX-Strecke, Planen › Strecke, und tippe auf «Versorgung entlang der Strecke suchen».',
    'Read the line «Longest stretch without water, shop or petrol station» under the number of places; the profile above shows the same stretch as a band.': 'Lies die Zeile «Längste Strecke ohne Wasser, Laden oder Tankstelle» unter der Zahl der Orte; das Höhenprofil zeigt dieselbe Strecke als Band.',
    'Under Fuel plan set one small bottle for this tour: the line turns into a warning and the band turns red.': 'Stelle im Verpflegungsplan für diese Tour eine kleine Flasche ein: Die Zeile wird zur Warnung und das Band rot.',
  },
};
