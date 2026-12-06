// «Ältere Trainings einmalig zählen» (Noah 06.12.2026, Karten «a: einmalig selbst zählen», «a: pro Sportart», «a: eine Zeile», Thread «Fitbit-Einheiten mit Puls»)
export default {
  title: 'Older workouts of the watch count once',
  lead: 'The clear workouts from before the watch counted by itself now count once, by themselves. You are told what was counted, by sport, and can take it back.',
  points: [
    { text: 'The older clear workouts count once by themselves, with a message by sport («12 older workouts counted: 7× Gym, 5× Cycling outdoors») and Undo', go: { href: '#/flow/sports', where: 'Aktiv › My activities › Count?: nothing older waits for a yes any more.' } },
    { text: '«Counted automatically» is one quiet line with your sports; «Change» opens the rules, and a line there takes the once-counted workouts back for good', go: { href: '#/flow/sports', where: 'Aktiv › My activities › Count?: the line «Counted automatically».' } },
  ],
  small: [],
  test: [
    'Open Aktiv › My activities: the card «Count?» no longer asks about «clear workouts from before»; a message tells what was counted, by sport.',
    'Open «Change» in the line «Counted automatically»: the line «Once counted on …» has the button «Take them back».',
  ],
  since: [],
  de: {
    'Older workouts of the watch count once': 'Ältere Trainings der Uhr zählen einmal',
    'The clear workouts from before the watch counted by itself now count once, by themselves. You are told what was counted, by sport, and can take it back.': 'Die eindeutigen Trainings von vor dem Von-selbst-Zählen zählen jetzt einmal von selbst. Du erfährst, was gezählt wurde, nach Sportart, und kannst es zurücknehmen.',
    'The older clear workouts count once by themselves, with a message by sport («12 older workouts counted: 7× Gym, 5× Cycling outdoors») and Undo': 'Die älteren eindeutigen Trainings zählen einmal von selbst, mit einer Meldung nach Sportart («12 ältere Trainings gezählt: 7× Gym, 5× Velo draussen») und Rückgängig',
    'Aktiv › My activities › Count?: nothing older waits for a yes any more.': 'Aktiv › Meine Aktivitäten › Zählen?: Älteres wartet nicht mehr auf ein Ja.',
    '«Counted automatically» is one quiet line with your sports; «Change» opens the rules, and a line there takes the once-counted workouts back for good': '«Automatisch gezählt» ist eine ruhige Zeile mit deinen Sportarten; «Ändern» öffnet die Regeln, und eine Zeile dort nimmt die einmal gezählten Trainings für immer zurück',
    'Aktiv › My activities › Count?: the line «Counted automatically».': 'Aktiv › Meine Aktivitäten › Zählen?: die Zeile «Automatisch gezählt».',
    'Open Aktiv › My activities: the card «Count?» no longer asks about «clear workouts from before»; a message tells what was counted, by sport.': 'Öffne Aktiv › Meine Aktivitäten: Die Karte «Zählen?» fragt nicht mehr nach «eindeutigen Trainings von früher»; eine Meldung sagt, was gezählt wurde, nach Sportart.',
    'Open «Change» in the line «Counted automatically»: the line «Once counted on …» has the button «Take them back».': 'Öffne «Ändern» in der Zeile «Automatisch gezählt»: Die Zeile «Einmalig am … nachgezählt» hat den Knopf «Zurücknehmen».',
  },
};
