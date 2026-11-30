// «Zahlen stimmen» (Noah 30.11.2026 «1a 2a 3a 4b 5b», Thread «Abhaken auf einen Blick verbessern»)
export default {
  title: 'The numbers agree on every page',
  lead: 'The watch counts everywhere, a recording that is too long no longer spoils the week, and the bike km count the rides that wait in «Zum Prüfen».',
  points: [
    { text: 'A recording of the watch over 8 hours counts nowhere until you say how long it really was: on Evaluate › Week a quiet card asks for the minutes', go: { href: '#/auswerten/woche', where: 'Shows on Auswerten › Woche only while the watch has a recording over 8 hours.' } },
    { text: 'Workouts of the watch without a tick count in the weekly review, on Today and in the milestones, exactly like in Evaluate', go: { href: '#/auswerten/woche', where: 'Auswerten › Woche: the same hours and workouts as on Today.' } },
    { text: 'The bike km of the milestones count the rides in «Zum Prüfen» too, and a line says how many km still wait', go: { href: '#/flow/milestones', where: 'Milestones: «Bike km», the line «counts: …».' } },
  ],
  small: [{ box: 'new', text: 'The check streak names your best run, and the hours of the milestones are the hours of Evaluate.' }],
  test: [
    'Open Evaluate › Week: if the watch has a recording over 8 hours, the card asks how long it was; type the minutes and tap «Count it».',
    'Open Heute and the weekly review: the hours and the number of workouts match the cards of Evaluate › Week.',
    'Open the milestones: «Bike km» says in its line how many km wait in «Zum Prüfen».',
  ],
  since: [],
  de: {
    'The numbers agree on every page': 'Die Zahlen stimmen auf jeder Seite',
    'The watch counts everywhere, a recording that is too long no longer spoils the week, and the bike km count the rides that wait in «Zum Prüfen».': 'Die Uhr zählt überall mit, eine zu lange Aufzeichnung verdirbt die Woche nicht mehr, und die Velo-km zählen die Fahrten, die in «Zum Prüfen» warten.',
    'A recording of the watch over 8 hours counts nowhere until you say how long it really was: on Evaluate › Week a quiet card asks for the minutes': 'Eine Aufzeichnung der Uhr über 8 Stunden zählt nirgends, bis du sagst, wie lange es wirklich war: in Auswerten › Woche fragt eine ruhige Karte nach den Minuten',
    'Workouts of the watch without a tick count in the weekly review, on Today and in the milestones, exactly like in Evaluate': 'Trainings der Uhr ohne Haken zählen im Wochenrückblick, auf Heute und in den Meilensteinen, genau wie in Auswerten',
    'The bike km of the milestones count the rides in «Zum Prüfen» too, and a line says how many km still wait': 'Die Velo-km der Meilensteine zählen auch die Fahrten in «Zum Prüfen», und eine Zeile sagt, wie viele km noch warten',
    'The check streak names your best run, and the hours of the milestones are the hours of Evaluate.': 'Die Serie beim Check nennt deinen besten Lauf, und die Stunden der Meilensteine sind die Stunden von Auswerten.',
    'Open Evaluate › Week: if the watch has a recording over 8 hours, the card asks how long it was; type the minutes and tap «Count it».': 'Öffne Auswerten › Woche: Hat die Uhr eine Aufzeichnung über 8 Stunden, fragt die Karte, wie lange es war; tippe die Minuten ein und tippe auf «Zählen».',
    'Open Heute and the weekly review: the hours and the number of workouts match the cards of Evaluate › Week.': 'Öffne Heute und den Wochenrückblick: die Stunden und die Zahl der Trainings passen zu den Karten in Auswerten › Woche.',
    'Open the milestones: «Bike km» says in its line how many km wait in «Zum Prüfen».': 'Öffne die Meilensteine: «Velo-km» sagt in seiner Zeile, wie viele km in «Zum Prüfen» warten.',
    'Shows on Auswerten › Woche only while the watch has a recording over 8 hours.': 'Zeigt sich in Auswerten › Woche nur, solange die Uhr eine Aufzeichnung über 8 Stunden hat.',
    'Auswerten › Woche: the same hours and workouts as on Today.': 'Auswerten › Woche: dieselben Stunden und Trainings wie auf Heute.',
    'Milestones: «Bike km», the line «counts: …».': 'Meilensteine: «Velo-km», die Zeile «zählt: …».',
  },
};
