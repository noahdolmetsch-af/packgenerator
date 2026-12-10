// «Eigene Challenge in einem Satz» (Noah «17» 09.12.2026, Thread «Alle Auswertungen mit allen Daten sicherstellen»)
export default {
  title: 'A challenge in one sentence',
  lead: 'Write «5 × gym in December» and the app builds the counter and the goal.',
  points: [
    { text: 'On Challenges, one line takes a sentence like «5 × gym in December» and shows what it understood; only «Create» starts it', go: { href: '#/flow/challenges', steps: [], where: 'Challenges, the part «A challenge in one sentence» between «New challenge» and «Ideas».' } },
    { text: 'The challenge counts every tick of the sport until the last day and gives a star when you reach it; the running ones stand below with «n of m»', go: { href: '#/flow/challenges', steps: [], where: 'Challenges, under the sentence line (it shows once a challenge runs).' } },
  ],
  small: [],
  test: [
    'Open Challenges and type «5 × gym in December» (the name of one of your sports) into «A challenge in one sentence»: a line says what it understood, «5 × Gym until 31 December».',
    'Tap «Create»: the challenge stands below as «0 of 5». «Stop» ends it and offers Undo.',
    'Type a sport that does not exist: the app asks which one of yours you mean.',
  ],
  since: [],
  de: {
    'A challenge in one sentence': 'Eine Challenge in einem Satz',
    'Write «5 × gym in December» and the app builds the counter and the goal.': 'Schreib «5 × Gym im Dezember», und die App baut Zähler und Ziel.',
    'On Challenges, one line takes a sentence like «5 × gym in December» and shows what it understood; only «Create» starts it': 'Auf Challenges nimmt eine Zeile einen Satz wie «5 × Gym im Dezember» und zeigt, was sie verstanden hat; erst «Anlegen» startet ihn',
    'Challenges, the part «A challenge in one sentence» between «New challenge» and «Ideas».': 'Challenges, der Teil «Eine Challenge in einem Satz» zwischen «Neue Challenge» und «Ideen».',
    'The challenge counts every tick of the sport until the last day and gives a star when you reach it; the running ones stand below with «n of m»': 'Die Challenge zählt jeden Haken der Sportart bis zum letzten Tag und gibt einen Stern, wenn du sie schaffst; die laufenden stehen darunter mit «n von m»',
    'Challenges, under the sentence line (it shows once a challenge runs).': 'Challenges, unter der Satz-Zeile (sie zeigt sich, sobald eine Challenge läuft).',
    'Open Challenges and type «5 × gym in December» (the name of one of your sports) into «A challenge in one sentence»: a line says what it understood, «5 × Gym until 31 December».': 'Öffne Challenges und schreib «5 × Gym im Dezember» (den Namen einer deiner Sportarten) in «Eine Challenge in einem Satz»: Eine Zeile sagt, was sie verstanden hat, «5 × Gym bis 31. Dezember».',
    'Tap «Create»: the challenge stands below as «0 of 5». «Stop» ends it and offers Undo.': 'Tippe «Anlegen»: Die Challenge steht darunter als «0 von 5». «Beenden» beendet sie und bietet Rückgängig.',
    'Type a sport that does not exist: the app asks which one of yours you mean.': 'Schreib eine Sportart, die es nicht gibt: Die App fragt, welche deiner Sportarten du meinst.',
  },
};
