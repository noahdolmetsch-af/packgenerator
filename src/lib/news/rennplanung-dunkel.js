// «Fahrten im Dunkeln» (Noah 10.12.2026 «1a»): the dark is judged where the ride began, with the longest stretch in the dark
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Planning», point «Night rides». The tab lives inside a race, so it cannot light up on the list of races.' };
export default {
  ohneBild: 'The tab «Planning» lives inside a single race, which the picture tool cannot open from the list of races.',
  title: 'Night rides counted where you rode',
  lead: 'In the race planning, the point «Night rides» now judges the dark where each ride began, not at the start of the race, and names the longest stretch you rode in the dark.',
  points: [
    { text: '«Night rides» says, for example, «18 rides in the dark in the last year, the longest 8.3 h in the dark»; the dark is counted at the place where the ride began (its track, else your home place)', go: WHERE },
  ],
  test: [
    'Open a race under Trips › Races and the tab «Planning». If you have rides that ended after sunset, the point «Night rides» carries a second line with their number and the longest stretch in the dark.',
    'Tap the point: the window shows the same line under «From your rides». Rides without a time or a place (no track, no home place) are not counted.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Planning», point «Night rides». The tab lives inside a race, so it cannot light up on the list of races.': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Planung», Punkt «Nachtfahrten». Der Reiter liegt im Rennen, deshalb leuchtet er auf der Liste der Rennen nicht.',
    'The tab «Planning» lives inside a single race, which the picture tool cannot open from the list of races.': 'Der Reiter «Planung» liegt in einem einzelnen Rennen, das das Bilder-Werkzeug von der Liste der Rennen aus nicht öffnen kann.',
    'Night rides counted where you rode': 'Nachtfahrten dort gezählt, wo du gefahren bist',
    'In the race planning, the point «Night rides» now judges the dark where each ride began, not at the start of the race, and names the longest stretch you rode in the dark.': 'In der Rennplanung beurteilt der Punkt «Nachtfahrten» das Dunkel jetzt dort, wo die Fahrt begann, nicht am Start des Rennens, und nennt die längste Strecke, die du im Dunkeln gefahren bist.',
    '«Night rides» says, for example, «18 rides in the dark in the last year, the longest 8.3 h in the dark»; the dark is counted at the place where the ride began (its track, else your home place)': '«Nachtfahrten» sagt zum Beispiel «18 Fahrten im Dunkeln im letzten Jahr, die längste 8.3 Std im Dunkeln»; das Dunkel wird dort gezählt, wo die Fahrt begann (ihre Spur, sonst dein Wohnort)',
    'Open a race under Trips › Races and the tab «Planning». If you have rides that ended after sunset, the point «Night rides» carries a second line with their number and the longest stretch in the dark.': 'Öffne ein Rennen unter Touren › Rennen und den Reiter «Planung». Hast du Fahrten, die nach Sonnenuntergang endeten, trägt der Punkt «Nachtfahrten» eine zweite Zeile mit ihrer Zahl und der längsten Strecke im Dunkeln.',
    'Tap the point: the window shows the same line under «From your rides». Rides without a time or a place (no track, no home place) are not counted.': 'Tippe auf den Punkt: Das Fenster zeigt dieselbe Zeile unter «Aus deinen Fahrten». Fahrten ohne Uhrzeit oder ohne Ort (keine Spur, kein Wohnort) zählen nicht.',
  },
};
