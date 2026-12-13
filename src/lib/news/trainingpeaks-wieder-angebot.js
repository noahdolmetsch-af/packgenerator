// Reparatur zu «TrainingPeaks jede Woche auswählen» (Noah 13.12.2026: «ich sehe es nicht», Thread «Trainingswoche jede Woche leicht anpassen»)
export default {
  title: 'TrainingPeaks workouts come back to your choice',
  lead: 'If TrainingPeaks workouts you had not chosen sat in your plan again, the next read of the calendar puts them back into «From TrainingPeaks».',
  points: [
    { text: 'Every time the app reads your TrainingPeaks calendar, workouts from today on that nobody touched and you did not choose are offered again in «Plan the week». What you chose, ticked or changed stays in your plan', go: { href: '#/week/plan', where: 'Plan the week, block «From TrainingPeaks».' } },
  ],
  small: [],
  test: [
    'Open Me › Connections, card TrainingPeaks, and tap «Fetch again».',
    'Open Plan the week: the TrainingPeaks workouts of the week stand in the block «From TrainingPeaks» with a tick each, not as fixed sessions in the days.',
  ],
  since: [],
  de: {
    'TrainingPeaks workouts come back to your choice': 'TrainingPeaks-Einheiten kommen wieder zur Auswahl',
    'If TrainingPeaks workouts you had not chosen sat in your plan again, the next read of the calendar puts them back into «From TrainingPeaks».': 'Wenn TrainingPeaks-Einheiten, die du nicht gewählt hattest, wieder in deinem Plan standen, legt das nächste Lesen des Kalenders sie zurück in «Aus TrainingPeaks».',
    'Every time the app reads your TrainingPeaks calendar, workouts from today on that nobody touched and you did not choose are offered again in «Plan the week». What you chose, ticked or changed stays in your plan': 'Jedes Mal, wenn die App deinen TrainingPeaks-Kalender liest, werden Einheiten ab heute, die niemand angefasst und die du nicht gewählt hast, in «Woche planen» wieder angeboten. Was du gewählt, abgehakt oder geändert hast, bleibt in deinem Plan.',
    'Plan the week, block «From TrainingPeaks».': 'Woche planen, Block «Aus TrainingPeaks».',
    'Open Me › Connections, card TrainingPeaks, and tap «Fetch again».': 'Öffne Ich › Verbindungen, Karte TrainingPeaks, und tippe «Neu abrufen».',
    'Open Plan the week: the TrainingPeaks workouts of the week stand in the block «From TrainingPeaks» with a tick each, not as fixed sessions in the days.': 'Öffne Woche planen: Die TrainingPeaks-Einheiten der Woche stehen im Block «Aus TrainingPeaks» mit je einem Häkchen, nicht als feste Einheiten in den Tagen.',
  },
};
