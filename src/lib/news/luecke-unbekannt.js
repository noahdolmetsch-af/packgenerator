// «Strecke ohne Antwort ist keine Lücke», Noah 31.12.2026 (La Gloria am Handy, «184 von 291 km ohne Antwort»): Reparatur der Wasser-Lücke
export default {
  title: 'Unanswered km are not a gap',
  lead: 'When the map service did not answer for part of a long tour, the supplies card no longer warns about a stretch without supplies there, and «Search again» asks only the missing pieces.',
  points: [
    { text: 'Km the map service did not answer for are «not known»: the warning «longest stretch without water, shop or petrol station» only names stretches that were asked and found empty', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route.' } },
    { text: '«Search again» asks only the pieces without an answer and keeps the places already found; a long tour waits a moment between two pieces', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route.' } },
  ],
  test: ['Open a long tour (200 km or more) and search the supplies; if the line «The map service did not answer for … km» shows, the red warning names only known stretches.', 'Tap «Search again»: the card asks only the missing pieces; the list keeps what was found.'],
  since: [],
  de: {
    'Unanswered km are not a gap': 'Strecke ohne Antwort ist keine Lücke',
    'When the map service did not answer for part of a long tour, the supplies card no longer warns about a stretch without supplies there, and «Search again» asks only the missing pieces.': 'Hat der Kartendienst für einen Teil einer langen Tour nicht geantwortet, warnt die Versorgungs-Karte dort nicht mehr vor einer Strecke ohne Versorgung, und «Nochmals suchen» fragt nur die fehlenden Stücke ab.',
    'Km the map service did not answer for are «not known»: the warning «longest stretch without water, shop or petrol station» only names stretches that were asked and found empty': 'Km, für die der Kartendienst nicht geantwortet hat, sind «nicht bekannt»: Die Warnung «Längste Strecke ohne Wasser, Laden oder Tankstelle» nennt nur Strecken, die abgefragt wurden und leer waren.',
    '«Search again» asks only the pieces without an answer and keeps the places already found; a long tour waits a moment between two pieces': '«Nochmals suchen» fragt nur die Stücke ohne Antwort ab und behält die schon gefundenen Orte; eine lange Tour wartet zwischen zwei Stücken einen Moment.',
    'Open a long tour (200 km or more) and search the supplies; if the line «The map service did not answer for … km» shows, the red warning names only known stretches.': 'Öffne eine lange Tour (ab 200 km) und suche die Versorgung; steht die Zeile «Der Kartendienst hat für … km nicht geantwortet», nennt die rote Warnung nur bekannte Strecken.',
    'Tap «Search again»: the card asks only the missing pieces; the list keeps what was found.': 'Tippe auf «Nochmals suchen»: Die Karte fragt nur die fehlenden Stücke ab; die Liste behält, was gefunden war.',
  },
};
