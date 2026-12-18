// «Gipfelbuch liest Touren» (Noah 18.12.2026 «Albispass wurde nicht erkannt … besser auch für vergangene Touren»)
export default {
  title: 'The summit book reads your tours too',
  lead: 'A pass you rode on a tour of the app now shows up in the summit book, also for tours of the past.',
  points: [
    { text: 'The summit book now also reads the way of your tours and the recordings of the app for its suggestions, not only Strava and files', go: { href: '#/flow/gipfelbuch', where: 'Shows when one of your tours or recordings led over a pass or a summit that is not in your summit book yet.' } },
    { text: 'One place on one day is one suggestion, whether Strava, a file, a recording or the tour saw it', go: null },
  ],
  test: [
    'Open the summit book and open the line «suggestions from your rides»: it may now name passes from your tours.',
    'A suggestion that comes from the route of a tour says «from the route of your tour»; tap «Into the summit book» to keep it.',
  ],
  since: [],
  de: {
    'The summit book reads your tours too': 'Das Gipfelbuch liest auch deine Touren',
    'A pass you rode on a tour of the app now shows up in the summit book, also for tours of the past.': 'Ein Pass, über den du auf einer Tour der App gefahren bist, erscheint jetzt im Gipfelbuch, auch bei Touren aus der Vergangenheit.',
    'The summit book now also reads the way of your tours and the recordings of the app for its suggestions, not only Strava and files': 'Das Gipfelbuch liest für seine Vorschläge jetzt auch die Strecke deiner Touren und die Aufnahmen der App, nicht nur Strava und Dateien',
    'Shows when one of your tours or recordings led over a pass or a summit that is not in your summit book yet.': 'Erscheint, wenn eine deiner Touren oder Aufnahmen über einen Pass oder Gipfel geführt hat, der noch nicht in deinem Gipfelbuch steht.',
    'One place on one day is one suggestion, whether Strava, a file, a recording or the tour saw it': 'Ein Ort an einem Tag ist ein Vorschlag, ob Strava, eine Datei, eine Aufnahme oder die Tour ihn gesehen hat',
    'Open the summit book and open the line «suggestions from your rides»: it may now name passes from your tours.': 'Öffne das Gipfelbuch und die Zeile «Vorschläge aus deinen Fahrten»: sie kann jetzt Pässe aus deinen Touren nennen.',
    'A suggestion that comes from the route of a tour says «from the route of your tour»; tap «Into the summit book» to keep it.': 'Ein Vorschlag aus der Strecke einer Tour sagt «nach der Strecke deiner Tour»; tippe auf «Ins Gipfelbuch», um ihn zu behalten.',
  },
};
