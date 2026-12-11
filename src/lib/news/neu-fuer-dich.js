// «Neu für dich» (Noah «5a» 07.12.2026, «1-7 alle umsetzen» 10.12.2026, Thread «App reagiert auf jeden Haken», Schritt 4)
export default {
  title: 'New for you',
  lead: 'When an evaluation has enough data for the first time, the card «Last activity» says so once.',
  points: [
    { text: 'After an activity the card says once: «New for you: …the app now knows what is usual for you» and leads to the evaluation of that sport', go: { href: '#/', where: 'Heute, the card «Last activity», when there are enough rides or runs of the same sport.' } },
    { text: 'The device only remembers that it said it; the switch «Sentences about your numbers» turns it off', go: { href: '#/', where: 'Ich › Appearance › Operation, the switch «Sentences about your numbers».' } },
  ],
  small: [],
  test: [
    'On Heute look at the card «Last activity» after a ride or run (once there are enough of the same sport).',
    'A line says «New for you: …» with «Look»; tap it: the year of that sport opens.',
    'The next activity does not say it again. Ich › Appearance › Operation › «Sentences about your numbers» turns the line off.',
  ],
  since: [],
  ohneBild: 'The line shows only with enough rides in the data; see the pictures of the pull request (390 and 1440 wide).',
  de: {
    'Heute, the card «Last activity», when there are enough rides or runs of the same sport.': 'Heute, die Karte «Letzte Aktivität», sobald es genug Fahrten oder Läufe derselben Sportart gibt.',
    'Ich › Appearance › Operation, the switch «Sentences about your numbers».': 'Ich › Darstellung › Bedienung, der Schalter «Sätze zu deinen Zahlen».',
    'New for you': 'Neu für dich',
    'When an evaluation has enough data for the first time, the card «Last activity» says so once.': 'Hat eine Auswertung zum ersten Mal genug Daten, sagt die Karte «Letzte Aktivität» das einmal.',
    'After an activity the card says once: «New for you: …the app now knows what is usual for you» and leads to the evaluation of that sport': 'Nach einer Aktivität sagt die Karte einmal: «Neu für dich: … weiss die App jetzt, was bei dir üblich ist» und führt zur Auswertung dieser Sportart',
    'The device only remembers that it said it; the switch «Sentences about your numbers» turns it off': 'Das Gerät merkt sich nur, dass es das gesagt hat; der Schalter «Sätze zu deinen Zahlen» schaltet es aus',
    'On Heute look at the card «Last activity» after a ride or run (once there are enough of the same sport).': 'Schau auf Heute bei der Karte «Letzte Aktivität» nach einer Fahrt oder einem Lauf (sobald es genug von derselben Sportart gibt).',
    'A line says «New for you: …» with «Look»; tap it: the year of that sport opens.': 'Eine Zeile sagt «Neu für dich: …» mit «Ansehen»; tippe darauf: Das Jahr dieser Sportart öffnet sich.',
    'The next activity does not say it again. Ich › Appearance › Operation › «Sentences about your numbers» turns the line off.': 'Die nächste Aktivität sagt es nicht noch einmal. Ich › Darstellung › Bedienung › «Sätze zu deinen Zahlen» schaltet die Zeile aus.',
  },
};
