// «TrainingPeaks jede Woche auswählen» (Noah 13.12.2026 «1-5a», Thread «Trainingswoche jede Woche leicht anpassen»), Teil 1
export default {
  title: 'Choose your TrainingPeaks workouts every week',
  lead: 'TrainingPeaks no longer fills your week by itself. It offers its workouts, the app ticks the ones that fit, and you decide.',
  points: [
    { text: 'In «Plan the week», a block «From TrainingPeaks» lists the offered workouts of this week with a tick each. The app ticks what fits your hours, keeps hard days apart and watches the bike share, and says why it moved, shortened or left one out', go: { href: '#/week/plan', where: 'Plan the week, above the days.' } },
    { text: 'A tap on a workout opens a window to change its day, time and length. «Take ticked workouts» puts them into your plan, with Undo; the others stay offered', go: { href: '#/week/plan', where: 'Plan the week, block «From TrainingPeaks».' } },
    { text: 'If you prefer the old way, switch «Choose the workouts every week» off on the TrainingPeaks card: then everything goes into the plan at once', go: { href: '#/me/connections', where: 'Me › Connections, card TrainingPeaks.' } },
  ],
  small: [],
  test: [
    'Open Me › Connections, card TrainingPeaks: «Choose the workouts every week» is on. Tap «Fetch again».',
    'Open Training › Week: no TrainingPeaks workout is in the plan yet.',
    'Open Plan the week: the block «From TrainingPeaks» lists the workouts with ticks and a reason line. Untick one, change another one with a tap, then tap «Take ticked workouts».',
    'The taken workouts stand on their days; the unticked one is still offered in the block.',
  ],
  since: [],
  de: {
    'Choose your TrainingPeaks workouts every week': 'Wähle deine TrainingPeaks-Einheiten jede Woche aus',
    'TrainingPeaks no longer fills your week by itself. It offers its workouts, the app ticks the ones that fit, and you decide.': 'TrainingPeaks füllt deine Woche nicht mehr von selbst. Es bietet seine Einheiten an, die App kreuzt an, was passt, und du entscheidest.',
    'In «Plan the week», a block «From TrainingPeaks» lists the offered workouts of this week with a tick each. The app ticks what fits your hours, keeps hard days apart and watches the bike share, and says why it moved, shortened or left one out': 'In «Woche planen» listet der Block «Aus TrainingPeaks» die angebotenen Einheiten dieser Woche mit je einem Häkchen. Die App kreuzt an, was zu deinen Stunden passt, hält harte Tage auseinander und achtet auf den Velo-Anteil, und sagt, warum sie eine verschoben, gekürzt oder weggelassen hat.',
    'Plan the week, above the days.': 'Woche planen, über den Tagen.',
    'A tap on a workout opens a window to change its day, time and length. «Take ticked workouts» puts them into your plan, with Undo; the others stay offered': 'Ein Tipp auf eine Einheit öffnet ein Fenster für Tag, Uhrzeit und Länge. «n Einheiten übernehmen» legt sie in deinen Plan, mit Rückgängig; die anderen bleiben angeboten.',
    'Plan the week, block «From TrainingPeaks».': 'Woche planen, Block «Aus TrainingPeaks».',
    'If you prefer the old way, switch «Choose the workouts every week» off on the TrainingPeaks card: then everything goes into the plan at once': 'Wenn du lieber den alten Weg willst, schalte «Jede Woche die Einheiten auswählen» auf der TrainingPeaks-Karte aus: Dann kommt alles sofort in den Plan.',
    'Me › Connections, card TrainingPeaks.': 'Ich › Verbindungen, Karte TrainingPeaks.',
    'Open Me › Connections, card TrainingPeaks: «Choose the workouts every week» is on. Tap «Fetch again».': 'Öffne Ich › Verbindungen, Karte TrainingPeaks: «Jede Woche die Einheiten auswählen» ist an. Tippe «Neu abrufen».',
    'Open Training › Week: no TrainingPeaks workout is in the plan yet.': 'Öffne Training › Woche: Noch keine TrainingPeaks-Einheit steht im Plan.',
    'Open Plan the week: the block «From TrainingPeaks» lists the workouts with ticks and a reason line. Untick one, change another one with a tap, then tap «Take ticked workouts».': 'Öffne Woche planen: Der Block «Aus TrainingPeaks» listet die Einheiten mit Häkchen und einer Begründung. Nimm bei einer das Häkchen weg, ändere eine andere mit einem Tipp und tippe dann «n Einheiten übernehmen».',
    'The taken workouts stand on their days; the unticked one is still offered in the block.': 'Die übernommenen Einheiten stehen auf ihren Tagen; die ohne Häkchen wird im Block weiter angeboten.',
  },
};
