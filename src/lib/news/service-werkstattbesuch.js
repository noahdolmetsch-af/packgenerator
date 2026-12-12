// «Service» im Velo-Countdown bietet den Werkstattbesuch an (Noah 07.12.2026 «1-5a», 10.12.2026 «1-7 alle umsetzen», Thread «App reagiert auf jeden Haken»)
export default {
  title: 'Service done: enter the workshop visit',
  lead: 'Tick «Bike service in the shop» in the bike countdown and the app offers to enter the workshop visit.',
  points: [
    { text: 'After you tick «Bike service in the shop» the countdown offers «Enter the workshop visit»; nothing is written until you save it', go: { href: '#/racecheck', where: 'Plan races in detail › a race: the bike countdown, under the list of steps.' } },
  ],
  small: [],
  test: [
    'Open a race › Plan the race in detail and tick the step «Bike service in the shop» in the bike countdown.',
    'Under the list a line offers «Enter the workshop visit». Tap it: the window of the workshop visit opens, the bike of the race is chosen.',
    '«Not now» hides the offer and keeps the tick.',
  ],
  since: [],
  ohneBild: 'The offer shows only after a tick on the race page; see the pictures of the pull request (390 and 1440 wide).',
  de: {
    'Plan races in detail › a race: the bike countdown, under the list of steps.': 'Rennen detailliert planen › ein Rennen: der Velo-Countdown, unter der Liste der Schritte.',
    'Service done: enter the workshop visit': 'Service gemacht: Werkstattbesuch eintragen',
    'Tick «Bike service in the shop» in the bike countdown and the app offers to enter the workshop visit.': 'Hake im Velo-Countdown «Service in der Werkstatt» ab, dann bietet die App an, den Werkstattbesuch einzutragen.',
    'After you tick «Bike service in the shop» the countdown offers «Enter the workshop visit»; nothing is written until you save it': 'Nach dem Haken bei «Service in der Werkstatt» bietet der Countdown «Werkstattbesuch eintragen» an; es wird nichts geschrieben, bis du es speicherst',
    'Open a race › Plan the race in detail and tick the step «Bike service in the shop» in the bike countdown.': 'Öffne ein Rennen › Rennen detailliert planen und hake im Velo-Countdown den Schritt «Service in der Werkstatt» ab.',
    'Under the list a line offers «Enter the workshop visit». Tap it: the window of the workshop visit opens, the bike of the race is chosen.': 'Unter der Liste bietet eine Zeile «Werkstattbesuch eintragen» an. Tippe darauf: Das Fenster des Werkstattbesuchs öffnet sich, das Velo des Rennens ist gewählt.',
    '«Not now» hides the offer and keeps the tick.': '«Nicht jetzt» blendet das Angebot aus, der Haken bleibt.',
  },
};
