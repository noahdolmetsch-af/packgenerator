// Reparatur: die Zeile «Runde Morgen» öffnet sich immer (Noah 23.12.2026 «Morgen Runde nicht öffenbar nachdem ich 1 Frage daraus beantwortet habe»)
export default {
  title: 'The line of an open round always leads somewhere',
  lead: 'Before the time of the morning round the line on Heute said that questions wait, but a tap did nothing once the first one was answered. Now it opens the page of the round with all its questions.',
  points: [
    { text: 'A tap on «Round morning: n questions wait» opens the questions of the round, also when none of them is due yet', go: { href: '#/check/morning', where: 'Heute, the first line; the page of the morning round.' } },
  ],
  test: [
    'Open Heute early in the morning, before the time of the morning round: the first line says «Round morning» and how many questions wait.',
    'Answer one question, then tap the line again: the page of the morning round opens with the questions that are left.',
  ],
  de: {
    'The line of an open round always leads somewhere': 'Die Zeile einer offenen Runde führt immer irgendwohin',
    'Before the time of the morning round the line on Heute said that questions wait, but a tap did nothing once the first one was answered. Now it opens the page of the round with all its questions.': 'Vor der Zeit der Morgen-Runde sagte die Zeile auf Heute, dass Fragen warten, aber ein Tipp tat nichts mehr, sobald die erste beantwortet war. Jetzt öffnet sie die Seite der Runde mit allen Fragen.',
    'A tap on «Round morning: n questions wait» opens the questions of the round, also when none of them is due yet': 'Ein Tipp auf «Runde Morgen: n Fragen warten» öffnet die Fragen der Runde, auch wenn noch keine fällig ist',
    'Heute, the first line; the page of the morning round.': 'Heute, die erste Zeile; die Seite der Morgen-Runde.',
    'Open Heute early in the morning, before the time of the morning round: the first line says «Round morning» and how many questions wait.': 'Öffne Heute früh am Morgen, vor der Zeit der Morgen-Runde: die erste Zeile sagt «Runde Morgen» und wie viele Fragen warten.',
    'Answer one question, then tap the line again: the page of the morning round opens with the questions that are left.': 'Beantworte eine Frage und tippe dann wieder auf die Zeile: die Seite der Morgen-Runde öffnet sich mit den Fragen, die noch übrig sind.',
  },
};
