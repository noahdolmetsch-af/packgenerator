// «Stern Muss auf der Tour-Seite», Noah 29.12.2026 «7d»: der Stern des Routenbuchs sitzt jetzt auch an den Orten der Versorgungs-Karte; Sterne kommen zuerst in den Kurs für den Edge und in «Rast suchen»
export default {
  title: 'Star «Must» on the tour page',
  lead: 'The star of the route book now sits on the places of the supplies card, and starred places go first into the course for the bike computer.',
  points: [
    { text: 'Every place of the supplies card has a star; one tap marks it «Must», the same star as in the route book, kept once', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route.' } },
    { text: 'Starred places go into the GPX and the FIT course for the Garmin Edge whatever kinds you chose, stay when there are too many points, and their names start with a mark (! for «Must»)', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Supplies along the route, below the list.' } },
    { text: 'On the ride «Find a rest» shows your starred places first', go: { href: '#/live', where: 'Ride › Find a rest.' } },
  ],
  test: ['Open a tour with a GPX route, Plan › Route, search the supplies and tap the star of a place.', 'Below the list the line «1 place with a star goes in first» appears; the GPX and the FIT course carry it with a «!» in front.', 'Open Tours › Route book of a race with the same place: it shows the star too.'],
  since: [],
  de: {
    'Star «Must» on the tour page': 'Stern «Muss» auf der Tour-Seite',
    'The star of the route book now sits on the places of the supplies card, and starred places go first into the course for the bike computer.': 'Der Stern des Routenbuchs sitzt jetzt auch an den Orten der Versorgungs-Karte, und Orte mit Stern kommen zuerst in den Kurs für den Fahrradcomputer.',
    'Every place of the supplies card has a star; one tap marks it «Must», the same star as in the route book, kept once': 'Jeder Ort der Versorgungs-Karte hat einen Stern; ein Tipp macht ihn zu «Muss», derselbe Stern wie im Routenbuch, nur einmal gespeichert.',
    'Starred places go into the GPX and the FIT course for the Garmin Edge whatever kinds you chose, stay when there are too many points, and their names start with a mark (! for «Must»)': 'Orte mit Stern kommen in die GPX und den FIT-Kurs für den Garmin Edge, egal welche Arten du gewählt hast, bleiben bei zu vielen Punkten drin, und ihre Namen beginnen mit einem Zeichen (! für «Muss»).',
    'Tours › a tour › Plan › Route › Supplies along the route, below the list.': 'Touren › eine Tour › Planen › Strecke › Versorgung an der Strecke, unter der Liste.',
    'On the ride «Find a rest» shows your starred places first': 'Unterwegs zeigt «Rast suchen» deine Orte mit Stern zuerst.',
    'Ride › Find a rest.': 'Unterwegs › Rast suchen.',
    'Open a tour with a GPX route, Plan › Route, search the supplies and tap the star of a place.': 'Öffne eine Tour mit GPX-Strecke, Planen › Strecke, suche die Versorgung und tippe auf den Stern eines Ortes.',
    'Below the list the line «1 place with a star goes in first» appears; the GPX and the FIT course carry it with a «!» in front.': 'Unter der Liste erscheint die Zeile «1 Ort mit Stern kommt zuerst hinein»; GPX und FIT-Kurs tragen ihn mit einem «!» davor.',
    'Open Tours › Route book of a race with the same place: it shows the star too.': 'Öffne Touren › Routenbuch eines Rennens mit demselben Ort: Er zeigt den Stern auch.',
  },
};
