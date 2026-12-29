// «Nicht gefahren» in der Auswertung (Noah «1a 2a 3a 4a» 29.12.2026): eine ruhige Zeile am Ende von Auswerten › Verlauf
export default {
  title: 'See how often you did not ride',
  lead: 'Auswerten › Verlauf now has a calm line «Tours not ridden» with the reason that came up most often.',
  points: [
    { text: 'A closed line at the end of Verlauf counts the tours you planned and then called off, for the period of the switch above', go: { href: '#/auswerten/verlauf', where: 'At the very end of the page, above the tiles.' } },
    { text: 'Open it for the list; a tour without a reason has «Why not?», one tap notes the reason, with Undo', go: { href: '#/auswerten/verlauf', where: 'In the opened line, the button at the right of a tour.' } },
  ],
  small: [{ box: 'new', text: 'From three answers on the line names the reason that came up most often; it only describes, never explains', go: { href: '#/auswerten/verlauf', where: 'Under the count in the closed line.' } }],
  test: [
    'Open Auswerten › Verlauf and scroll to the end: the line «… tours not ridden» (only when a tour was called off).',
    'Tap the line, then «Why not?» at a tour and pick a reason; tap «Undo».',
  ],
  since: [],
  de: {
    'See how often you did not ride': 'Sieh, wie oft du nicht gefahren bist',
    'Auswerten › Verlauf now has a calm line «Tours not ridden» with the reason that came up most often.': 'Auswerten › Verlauf hat jetzt eine ruhige Zeile «Nicht gefahren» mit dem Grund, der am häufigsten vorkam.',
    'A closed line at the end of Verlauf counts the tours you planned and then called off, for the period of the switch above': 'Eine zugeklappte Zeile am Ende von Verlauf zählt die Touren, die du geplant und dann abgesagt hast, für den Zeitraum des Schalters oben',
    'At the very end of the page, above the tiles.': 'Ganz am Ende der Seite, über den Kacheln.',
    'Open it for the list; a tour without a reason has «Why not?», one tap notes the reason, with Undo': 'Öffne sie für die Liste; eine Tour ohne Grund hat «Warum nicht?», ein Tipp hält den Grund fest, mit Rückgängig',
    'In the opened line, the button at the right of a tour.': 'In der geöffneten Zeile, die Taste rechts bei einer Tour.',
    'From three answers on the line names the reason that came up most often; it only describes, never explains': 'Ab drei Antworten nennt die Zeile den Grund, der am häufigsten vorkam; sie beschreibt nur und erklärt nie',
    'Under the count in the closed line.': 'Unter der Zahl in der zugeklappten Zeile.',
    'Open Auswerten › Verlauf and scroll to the end: the line «… tours not ridden» (only when a tour was called off).': 'Öffne Auswerten › Verlauf und scrolle ans Ende: die Zeile «… Touren nicht gefahren» (nur wenn eine Tour abgesagt wurde).',
    'Tap the line, then «Why not?» at a tour and pick a reason; tap «Undo».': 'Tippe die Zeile an, dann bei einer Tour «Warum nicht?» und wähle einen Grund; tippe «Rückgängig».',
  },
};
