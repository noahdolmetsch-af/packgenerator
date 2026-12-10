// «Frühaufsteher» und «Zone-2-Woche» (Noah «15» «13» 09.12.2026, Thread «Alle Auswertungen mit allen Daten sicherstellen»)
export default {
  title: 'Two week challenges: early riser and zone 2',
  lead: 'Challenges has two goals per week that count from your watch and Strava.',
  points: [
    { text: '«Early riser»: five trainings before 8 in one week (the number is yours to change)', go: { href: '#/flow/challenges', steps: [], where: 'Challenges, the part «Week challenges», the line «Early riser» with «Start».' } },
    { text: '«Zone 2 week»: minutes easy in zone 2 in one week; the week only counts while the hard minutes in zones 4 and 5 stay small, and the card says why when it does not', go: { href: '#/flow/challenges', steps: [], where: 'Challenges, the part «Week challenges», the line «Zone 2 week» with «Start».' } },
  ],
  small: [],
  test: [
    'Open Challenges: under «Week challenges» stand «Early riser» and «Zone 2 week». Change the number and tap «Start».',
    'The card shows this week as «n of m», a bar and the weeks reached. Only trainings with a known start time (early riser) or a pulse curve (zone 2) count.',
    '«Stop» ends it and offers Undo.',
  ],
  since: [],
  de: {
    'Two week challenges: early riser and zone 2': 'Zwei Wochen-Challenges: Frühaufsteher und Zone 2',
    'Challenges has two goals per week that count from your watch and Strava.': 'Challenges hat zwei Wochenziele, die aus deiner Uhr und Strava zählen.',
    '«Early riser»: five trainings before 8 in one week (the number is yours to change)': '«Frühaufsteher»: fünf Trainings vor 8 Uhr in einer Woche (die Zahl änderst du selbst)',
    'Challenges, the part «Week challenges», the line «Early riser» with «Start».': 'Challenges, der Teil «Wochen-Challenges», die Zeile «Frühaufsteher» mit «Starten».',
    '«Zone 2 week»: minutes easy in zone 2 in one week; the week only counts while the hard minutes in zones 4 and 5 stay small, and the card says why when it does not': '«Zone-2-Woche»: Minuten locker in Zone 2 in einer Woche; die Woche zählt nur, solange die harten Minuten in Zone 4 und 5 klein bleiben, und die Karte sagt warum, wenn nicht',
    'Challenges, the part «Week challenges», the line «Zone 2 week» with «Start».': 'Challenges, der Teil «Wochen-Challenges», die Zeile «Zone-2-Woche» mit «Starten».',
    'Open Challenges: under «Week challenges» stand «Early riser» and «Zone 2 week». Change the number and tap «Start».': 'Öffne Challenges: Unter «Wochen-Challenges» stehen «Frühaufsteher» und «Zone-2-Woche». Ändere die Zahl und tippe «Starten».',
    'The card shows this week as «n of m», a bar and the weeks reached. Only trainings with a known start time (early riser) or a pulse curve (zone 2) count.': 'Die Karte zeigt diese Woche als «n von m», einen Balken und die geschafften Wochen. Es zählen nur Trainings mit bekannter Startzeit (Frühaufsteher) oder Pulskurve (Zone 2).',
    '«Stop» ends it and offers Undo.': '«Beenden» beendet sie und bietet Rückgängig.',
  },
};
