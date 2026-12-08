// «Puls über die Zeit» (Noah 08.12.2026 «1a 2a 3a 4b»): the chart of a workout can be tapped, marks the highest pulse, shows the recovery after the end, colours a zone and draws the last similar workout
export default {
  title: 'The pulse chart you can tap',
  lead: 'The pulse over time of a workout now shows values when you tap it, marks the highest pulse and, for a workout of your watch, shows how fast the pulse fell after the end.',
  points: [
    { text: 'Tap or drag along the chart: it says the minute, the pulse and the zone; the highest pulse is marked with its number', go: { href: '#/flow/training?view=list', where: 'Active › Training › Activities: open a workout (Strava or your watch), «Heart rate over time».' } },
    { text: 'For a workout of your watch: «Recovery» shows the pulse at the end and after 1 and 2 minutes, with the drop', go: { href: '#/flow/training?view=list', where: 'Active › Training › Activities: open a workout from your watch, under the chart.' } },
    { text: 'Tap a zone row to colour the stretches in that zone in the chart; a grey line shows your last similar workout of the watch', go: { href: '#/flow/training?view=list', where: 'Active › Training › Activities: open a workout from your watch, «Time in heart rate zones».' } },
  ],
  small: [{ box: 'nicer', text: 'The line «Only looking …» at the end of a watch workout is gone' }],
  test: [
    'Open a workout of your watch with a pulse (a run) in Active › Training › Activities and tap the chart «Heart rate over time»: above it stands the minute with the pulse and the zone, the highest pulse is marked with its number.',
    'Under the chart stands «Recovery» with the pulse at the end and after 1 and 2 minutes (only when the watch kept measuring after the workout); tap the chart in the grey part after the end.',
    'Tap «Z4 …» in the zones: its stretches turn coloured in the chart; tap it again to clear. Where you did a similar workout before, a grey line «Last time …» runs along.',
  ],
  since: [],
  de: {
    'The pulse chart you can tap': 'Das Pulsdiagramm zum Antippen',
    'The pulse over time of a workout now shows values when you tap it, marks the highest pulse and, for a workout of your watch, shows how fast the pulse fell after the end.': 'Der Puls über die Zeit eines Trainings zeigt jetzt beim Antippen Werte, markiert den Höchstpuls und zeigt bei einem Training der Uhr, wie schnell der Puls nach dem Ende gefallen ist.',
    'Tap or drag along the chart: it says the minute, the pulse and the zone; the highest pulse is marked with its number': 'Tippe oder ziehe über das Diagramm: Es nennt die Minute, den Puls und die Zone; der Höchstpuls ist mit seiner Zahl markiert',
    'Active › Training › Activities: open a workout (Strava or your watch), «Heart rate over time».': 'Aktiv › Training › Aktivitäten: ein Training (Strava oder Uhr) öffnen, «Puls über die Zeit».',
    'For a workout of your watch: «Recovery» shows the pulse at the end and after 1 and 2 minutes, with the drop': 'Bei einem Training der Uhr: «Erholung» zeigt den Puls am Ende und nach 1 und 2 Minuten, mit dem Abfall',
    'Active › Training › Activities: open a workout from your watch, under the chart.': 'Aktiv › Training › Aktivitäten: ein Training deiner Uhr öffnen, unter dem Diagramm.',
    'Tap a zone row to colour the stretches in that zone in the chart; a grey line shows your last similar workout of the watch': 'Tippe auf eine Zonenzeile, dann färbt das Diagramm die Stellen in dieser Zone; eine graue Linie zeigt dein letztes ähnliches Training der Uhr',
    'Active › Training › Activities: open a workout from your watch, «Time in heart rate zones».': 'Aktiv › Training › Aktivitäten: ein Training deiner Uhr öffnen, «Zeit in Pulszonen».',
    'The line «Only looking …» at the end of a watch workout is gone': 'Der Satz «Nur zum Ansehen …» am Ende eines Trainings der Uhr ist weg',
    'Open a workout of your watch with a pulse (a run) in Active › Training › Activities and tap the chart «Heart rate over time»: above it stands the minute with the pulse and the zone, the highest pulse is marked with its number.': 'Öffne ein Training deiner Uhr mit Puls (einen Lauf) in Aktiv › Training › Aktivitäten und tippe auf das Diagramm «Puls über die Zeit»: Darüber steht die Minute mit Puls und Zone, der Höchstpuls ist mit seiner Zahl markiert.',
    'Under the chart stands «Recovery» with the pulse at the end and after 1 and 2 minutes (only when the watch kept measuring after the workout); tap the chart in the grey part after the end.': 'Unter dem Diagramm steht «Erholung» mit dem Puls am Ende und nach 1 und 2 Minuten (nur wenn die Uhr nach dem Training weiter gemessen hat); tippe im grauen Teil nach dem Ende auf das Diagramm.',
    'Tap «Z4 …» in the zones: its stretches turn coloured in the chart; tap it again to clear. Where you did a similar workout before, a grey line «Last time …» runs along.': 'Tippe bei den Zonen auf «Z4 …»: Die Stellen färben sich im Diagramm; tippe nochmals, dann ist es wieder weg. Wo du früher ein ähnliches Training gemacht hast, läuft eine graue Linie «Letztes Mal …» mit.',
  },
};
