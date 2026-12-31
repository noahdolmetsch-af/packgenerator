// «Sonntag und Feiertag auf der Tour», Noah 29.12.2026 «6d»: die Versorgungs-Karte sagt, wenn ein Sonntag oder Feiertag in den Tagen der Tour liegt; der Verpflegungsplan nennt mehr Reserve
export default {
  title: 'Sunday and holiday on the tour',
  lead: 'When a Sunday or a public holiday falls on your tour, the supplies card says that shops are often shut, and the food and water plan names a reserve.',
  points: [
    { text: 'The supplies card names the Sunday or public holiday and what the country info of the race page says about shops there', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route.' } },
    { text: 'The food and water plan adds a line with about a quarter more food and water to carry on such a day', go: { href: '#/trips/fuel', where: 'Tours › a tour › Food and water.' } },
  ],
  test: ['Open a tour with a GPX route that starts on a Sunday, Plan › Route, and search the supplies.', 'The line above the kinds names the Sunday and says that shops are often shut.', 'Open Food and water for the same tour: a line names the reserve to carry.'],
  since: [],
  de: {
    'Sunday and holiday on the tour': 'Sonntag und Feiertag auf der Tour',
    'When a Sunday or a public holiday falls on your tour, the supplies card says that shops are often shut, and the food and water plan names a reserve.': 'Liegt ein Sonntag oder Feiertag auf deiner Tour, sagt die Versorgungs-Karte, dass Läden oft zu sind, und der Verpflegungsplan nennt eine Reserve.',
    'The supplies card names the Sunday or public holiday and what the country info of the race page says about shops there': 'Die Versorgungs-Karte nennt den Sonntag oder Feiertag und sagt, was die Länder-Info der Rennen-Seite über Läden dort schreibt.',
    'The food and water plan adds a line with about a quarter more food and water to carry on such a day': 'Der Verpflegungsplan nennt an einem solchen Tag in einer Zeile etwa ein Viertel mehr Essen und Wasser zum Mitnehmen.',
    'Tours › a tour › Food and water.': 'Touren › eine Tour › Verpflegung.',
    'Open a tour with a GPX route that starts on a Sunday, Plan › Route, and search the supplies.': 'Öffne eine Tour mit GPX-Strecke, die an einem Sonntag startet, Planen › Strecke, und suche die Versorgung.',
    'The line above the kinds names the Sunday and says that shops are often shut.': 'Die Zeile über den Arten nennt den Sonntag und sagt, dass Läden oft zu sind.',
    'Open Food and water for the same tour: a line names the reserve to carry.': 'Öffne Verpflegung für dieselbe Tour: Eine Zeile nennt die Reserve zum Mitnehmen.',
  },
};
