// «Eine Wochenrechnung» (Noah «ja» 06.12.2026, Gesamtklicktest Fund B1, Thread «Wochenplan-Vorschläge verlässlich machen»)
export default {
  title: 'One count for your week',
  lead: 'Training, the weekly plan, «My week» and your goals now say the same hours for this week, and each number says what it counts.',
  points: [
    { text: '«Done» counts everything you really did: every unit with a tick, your watch or Strava, once each. It is the same number as on Today, in the weekly review and in Evaluate', go: { href: '#/flow/training', where: 'Training › Week, in the card «This week».' } },
    { text: '«Planned» is counted at one place: the plan, TrainingPeaks, your own sessions and the team dates. The free rest day holds no hours. Training, the weekly plan and «My week» show the same hours', go: { href: '#/flow/wochenplan', where: 'Training › Weekly plan, the line «Plan: … of … h».' } },
  ],
  small: [
    { box: 'new', text: 'Under «Planned» and «Done» a small line says what the number counts' },
  ],
  test: [
    'Open Training › Week and look at the card «This week»: «Planned» and «Done» each have a small line that says what they count.',
    'Open Training › Weekly plan: «Plan: … of … h» shows the same hours as «Planned» on Training.',
    'Open Training › My training plan: the hours at the top are the same «Done» and «Planned» as on Training, and a sentence above them says what they count.',
  ],
  since: [],
  de: {
    'One count for your week': 'Eine Rechnung für deine Woche',
    'Training, the weekly plan, «My week» and your goals now say the same hours for this week, and each number says what it counts.': 'Training, der Wochenplan, «Meine Woche» und deine Ziele nennen jetzt für diese Woche dieselben Stunden, und jede Zahl sagt, was sie zählt.',
    '«Done» counts everything you really did: every unit with a tick, your watch or Strava, once each. It is the same number as on Today, in the weekly review and in Evaluate': '«Erledigt» zählt alles, was du wirklich gemacht hast: jede Einheit mit Haken, Uhr oder Strava, einmal gezählt. Es ist dieselbe Zahl wie auf Heute, im Wochenrückblick und in Auswerten.',
    'Training › Week, in the card «This week».': 'Training › Woche, in der Karte «Diese Woche».',
    '«Planned» is counted at one place: the plan, TrainingPeaks, your own sessions and the team dates. The free rest day holds no hours. Training, the weekly plan and «My week» show the same hours': '«Geplant» wird an einer Stelle gerechnet: der Plan, TrainingPeaks, deine eigenen Einheiten und die Termine des Teams. Der freie Ruhetag hat keine Stunden. Training, der Wochenplan und «Meine Woche» zeigen dieselben Stunden.',
    'Training › Weekly plan, the line «Plan: … of … h».': 'Training › Wochenplan, die Zeile «Plan: … Std von … Std».',
    'Under «Planned» and «Done» a small line says what the number counts': 'Unter «Geplant» und «Erledigt» sagt eine kleine Zeile, was die Zahl zählt',
    'Open Training › Week and look at the card «This week»: «Planned» and «Done» each have a small line that says what they count.': 'Öffne Training › Woche und sieh die Karte «Diese Woche» an: «Geplant» und «Erledigt» haben je eine kleine Zeile, die sagt, was sie zählen.',
    'Open Training › Weekly plan: «Plan: … of … h» shows the same hours as «Planned» on Training.': 'Öffne Training › Wochenplan: «Plan: … Std von … Std» zeigt dieselben Stunden wie «Geplant» auf Training.',
    'Open Training › My training plan: the hours at the top are the same «Done» and «Planned» as on Training, and a sentence above them says what they count.': 'Öffne Training › Mein Trainingsplan: Die Stunden oben sind dasselbe «Erledigt» und «Geplant» wie auf Training, und ein Satz darüber sagt, was sie zählen.',
  },
};
