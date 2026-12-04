// «Anreise-Check» (Noah 02.12.2026 «1b dann c und a», Warteliste 03.12.2026 «jetzt»): the journey to the start and home, checked
export default {
  title: 'Journey check for your race',
  lead: 'Plan how you get to the start and home again; the next race tells you what is still missing.',
  points: [
    { text: 'Trips › Races › your race › Prepare: the new box «Journey» for the way there, the way home and the bed before the start (way, day, time, booked, a place for the bike)', go: { href: '#/race', steps: [{ text: 'Coming|races' }] } },
    { text: 'Trips › Races › Coming: the next race has a sixth tick «Journey»; it says what is missing («the way home is missing», «no bike place on the way there») and leads to the box', go: { href: '#/race', steps: [{ text: 'Coming|races' }] } },
  ],
  test: [
    'Go to Trips › Races, open the sample race and tap «Prepare»: the box «Journey» is there.',
    'Choose «Train» for the way there and a day: below the box a line says the way home and the place for the bike are missing.',
    'Go back to «Coming»: the next race shows the tick «Journey» with the first thing that is missing and the link «Plan the journey».',
  ],
  since: [],
  ohneBild: 'the lines lead to a race of the app with a start day; without your own race the page is empty, so a fixed picture would show nothing',
  de: {
    'Journey check for your race': 'Anreise-Check für dein Rennen',
    'Plan how you get to the start and home again; the next race tells you what is still missing.': 'Plane, wie du zum Start und wieder heim kommst; das nächste Rennen sagt dir, was noch fehlt.',
    'Trips › Races › your race › Prepare: the new box «Journey» for the way there, the way home and the bed before the start (way, day, time, booked, a place for the bike)': 'Touren › Rennen › dein Rennen › Vorbereiten: die neue Box «Anreise» für den Hinweg, den Heimweg und das Bett vor dem Start (Weg, Tag, Zeit, gebucht, ein Platz fürs Velo)',
    'Trips › Races › Coming: the next race has a sixth tick «Journey»; it says what is missing («the way home is missing», «no bike place on the way there») and leads to the box': 'Touren › Rennen › Kommende: Das nächste Rennen hat einen sechsten Haken «Anreise»; er sagt, was fehlt («der Heimweg fehlt», «kein Velo-Platz auf dem Hinweg»), und führt zur Box',
    'Go to Trips › Races, open the sample race and tap «Prepare»: the box «Journey» is there.': 'Geh zu Touren › Rennen, öffne das Muster-Rennen und tippe auf «Vorbereiten»: Die Box «Anreise» ist da.',
    'Choose «Train» for the way there and a day: below the box a line says the way home and the place for the bike are missing.': 'Wähle «Zug» für die Hinreise und einen Tag: Unter der Box steht, dass der Heimweg und der Platz fürs Velo fehlen.',
    'Go back to «Coming»: the next race shows the tick «Journey» with the first thing that is missing and the link «Plan the journey».': 'Geh zurück zu «Kommende»: Das nächste Rennen zeigt den Haken «Anreise» mit dem, was zuerst fehlt, und dem Link «Anreise planen».',
  },
};
