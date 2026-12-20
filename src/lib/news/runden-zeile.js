// «Runden-Zeile» und «Nachfassen» (Noah «3a» «4a» 20.12.2026, Thread «Wi gaht's + Datenanalyse»)
export default {
  title: 'An open round is hard to miss',
  lead: 'A line on top of Heute says which round of «Wi gaht\'s?» is open and how many questions wait. And if you leave a round open, a quiet second message follows 90 minutes later.',
  points: [
    { text: 'On top of Heute: «Midday round: 5 questions wait ›» until the round is answered; a tap leads to it', go: { href: '#/', where: 'Heute, the first line.' } },
    { text: 'A round you leave open gets one quiet follow-up message 90 minutes after its message (not after 22:30)', go: { href: '#/me/push', where: 'Ich, reminders on the phone, card «Daily».' } },
  ],
  test: [
    'Open Heute between 11:00 and 18:00: the first line says «Midday round» and how many questions wait. Answer them in the card of the day: the number counts down and the line goes away.',
    'Open Ich › Reminders on the phone, card «Daily»: with «Midday» on and the round left open, a second message «Round still open» comes 90 minutes after the first.',
  ],
  de: {
    'An open round is hard to miss': 'Eine offene Runde übersiehst du kaum',
    'A line on top of Heute says which round of «Wi gaht\'s?» is open and how many questions wait. And if you leave a round open, a quiet second message follows 90 minutes later.': 'Eine Zeile ganz oben auf Heute sagt, welche Runde von «Wi gaht\'s?» offen ist und wie viele Fragen warten. Und lässt du eine Runde offen, folgt 90 Minuten später eine leise zweite Mitteilung.',
    'On top of Heute: «Midday round: 5 questions wait ›» until the round is answered; a tap leads to it': 'Ganz oben auf Heute: «Mittags-Runde: 5 Fragen warten ›», bis die Runde beantwortet ist; ein Tipp führt hin',
    'Heute, the first line.': 'Heute, die erste Zeile.',
    'A round you leave open gets one quiet follow-up message 90 minutes after its message (not after 22:30)': 'Eine offene Runde bekommt 90 Minuten nach ihrer Mitteilung eine leise zweite (nicht nach 22:30)',
    'Ich, reminders on the phone, card «Daily».': 'Ich, Erinnerungen aufs Handy, Karte «Täglich».',
    'Open Heute between 11:00 and 18:00: the first line says «Midday round» and how many questions wait. Answer them in the card of the day: the number counts down and the line goes away.': 'Öffne Heute zwischen 11 und 18 Uhr: die erste Zeile sagt «Mittags-Runde» und wie viele Fragen warten. Beantworte sie in der Tageskarte: die Zahl zählt herunter und die Zeile verschwindet.',
    'Open Ich › Reminders on the phone, card «Daily»: with «Midday» on and the round left open, a second message «Round still open» comes 90 minutes after the first.': 'Öffne Ich › Erinnerungen aufs Handy, Karte «Täglich»: ist «Mittag» an und die Runde bleibt offen, kommt 90 Minuten nach der ersten eine zweite Mitteilung «Runde noch offen».',
  },
};
