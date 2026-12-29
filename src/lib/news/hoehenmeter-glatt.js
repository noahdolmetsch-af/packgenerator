// «Höhenmeter geglättet» (Noah «a» 29.12.2026, Thread «Rennen-Bereich mit impeccable testen», Beispiel La Gloria): the climbing of a loaded route is counted from smoothed heights
export default {
  title: 'Climbing counted from smoothed heights',
  lead: 'A loaded route no longer adds every wobble of the GPS: La Gloria now shows about 7 600 m instead of 13 685 m.',
  points: [
    { text: 'The climbing of a route file (a trip or a race) is counted from heights smoothed over about 200 m', go: { href: '#/race', where: 'Race › Prepare › «Load the route files (GPX)», then look at the metres of climbing in the header.' } },
  ],
  small: [{ box: 'new', text: 'Rides you recorded keep the numbers of your device' }],
  test: [
    'Open a race › Prepare › «Load the route files (GPX)» and choose a GPX file of a mountain route.',
    'The header shows fewer metres of climbing than before, close to what the organisers print.',
    'A ride that was recorded with a watch still shows its own metres.',
  ],
  since: [],
  de: {
    'Climbing counted from smoothed heights': 'Höhenmeter aus geglätteten Höhen gezählt',
    'A loaded route no longer adds every wobble of the GPS: La Gloria now shows about 7 600 m instead of 13 685 m.': 'Eine geladene Strecke zählt nicht mehr jedes Zittern des GPS mit: La Gloria zeigt jetzt etwa 7 600 m statt 13 685 m.',
    'The climbing of a route file (a trip or a race) is counted from heights smoothed over about 200 m': 'Die Höhenmeter einer Streckendatei (Tour oder Rennen) werden aus Höhen gezählt, die über etwa 200 m geglättet sind',
    'Race › Prepare › «Load the route files (GPX)», then look at the metres of climbing in the header.': 'Rennen › Vorbereiten › «Routendateien laden (GPX)», dann die Höhenmeter im Kopf ansehen.',
    'Rides you recorded keep the numbers of your device': 'Aufgezeichnete Fahrten behalten die Zahlen deiner Uhr',
    'Open a race › Prepare › «Load the route files (GPX)» and choose a GPX file of a mountain route.': 'Öffne ein Rennen › Vorbereiten › «Routendateien laden (GPX)» und wähle eine GPX-Datei einer Bergstrecke.',
    'The header shows fewer metres of climbing than before, close to what the organisers print.': 'Der Kopf zeigt weniger Höhenmeter als vorher, nah an dem, was die Veranstalter angeben.',
    'A ride that was recorded with a watch still shows its own metres.': 'Eine mit der Uhr aufgezeichnete Fahrt zeigt weiter ihre eigenen Höhenmeter.',
  },
};
