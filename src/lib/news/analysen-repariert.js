// «Analysen reparieren» (Noah «a» 30.11.2026, Training › Analysen): fünf Stellen, an denen die Karten sich selbst widersprachen oder Wichtiges verschwiegen
export default {
  title: 'Analyses made clear',
  lead: 'Five cards in Training › Analyses now say one thing each, and name what they leave out.',
  points: [
    { text: 'Month against month starts with this month against the one before, both only up to today\'s day, so a part month is compared fairly', go: { href: '#/flow/training', where: 'Shows in the tab «Analyses», in the card «Month against month».' } },
    { text: 'The endurance check names its numbers («Mean of all rides» and «Trend line») and draws the trend line only from five rides; the FTP over the months follows your rides, with your set FTP named next to it', go: { href: '#/flow/training', where: 'Shows in the tab «Analyses», in the cards «Endurance check» and «FTP over the months».' } },
    { text: '«Plan kept?» counts what is still open next to what is due, and «Load per week» counts workouts of the watch as activities and says which weeks have no load value', go: { href: '#/flow/training', where: 'Shows in the tab «Analyses», in the cards «Plan kept?» and «Load per week».' } },
  ],
  small: [{ box: 'new', text: 'Nothing is rated; the cards only say what they count' }],
  test: [
    'Open Aktiv › Training › Analyses: «Month against month» shows this month against the month before and says «up to day …».',
    'In «Endurance check» point at the last day: «Mean of all rides» stands next to «Trend line»; with fewer than five rides there is no trend line.',
    'In «Load per week» point at a week with a workout of the watch: it counts as an activity and is listed as «Without load value».',
  ],
  since: [],
  de: {
    'Analyses made clear': 'Analysen klarer',
    'Five cards in Training › Analyses now say one thing each, and name what they leave out.': 'Fünf Karten in Training › Analysen sagen jetzt je eine Sache und nennen, was sie weglassen.',
    'Month against month starts with this month against the one before, both only up to today\'s day, so a part month is compared fairly': 'Monat gegen Monat beginnt mit diesem Monat gegen den Monat davor, beide nur bis zum heutigen Tag, so wird ein angefangener Monat fair verglichen',
    'Shows in the tab «Analyses», in the card «Month against month».': 'Erscheint im Reiter «Analysen», in der Karte «Monat gegen Monat».',
    'The endurance check names its numbers («Mean of all rides» and «Trend line») and draws the trend line only from five rides; the FTP over the months follows your rides, with your set FTP named next to it': 'Der Ausdauer-Check nennt seine Zahlen («Mittel aller Fahrten» und «Trendlinie») und zeichnet die Trendlinie erst ab fünf Fahrten; die FTP über die Monate folgt deinen Fahrten, deine eingestellte FTP steht daneben',
    'Shows in the tab «Analyses», in the cards «Endurance check» and «FTP over the months».': 'Erscheint im Reiter «Analysen», in den Karten «Ausdauer-Check» und «FTP über die Monate».',
    '«Plan kept?» counts what is still open next to what is due, and «Load per week» counts workouts of the watch as activities and says which weeks have no load value': '«Plan erfüllt?» zählt, was noch offen ist, neben dem, was fällig ist, und «Belastung pro Woche» zählt Trainings der Uhr als Aktivitäten und sagt, welche Wochen keinen Belastungswert haben',
    'Shows in the tab «Analyses», in the cards «Plan kept?» and «Load per week».': 'Erscheint im Reiter «Analysen», in den Karten «Plan erfüllt?» und «Belastung pro Woche».',
    'Nothing is rated; the cards only say what they count': 'Nichts wird bewertet; die Karten sagen nur, was sie zählen',
    'Open Aktiv › Training › Analyses: «Month against month» shows this month against the month before and says «up to day …».': 'Aktiv › Training › Analysen öffnen: «Monat gegen Monat» zeigt diesen Monat gegen den Monat davor und sagt «bis zum … .».',
    'In «Endurance check» point at the last day: «Mean of all rides» stands next to «Trend line»; with fewer than five rides there is no trend line.': 'Im «Ausdauer-Check» auf den letzten Tag zeigen: «Mittel aller Fahrten» steht neben «Trendlinie»; mit weniger als fünf Fahrten gibt es keine Trendlinie.',
    'In «Load per week» point at a week with a workout of the watch: it counts as an activity and is listed as «Without load value».': 'In «Belastung pro Woche» auf eine Woche mit einem Training der Uhr zeigen: es zählt als Aktivität und steht als «Ohne Belastungswert».',
  },
};
