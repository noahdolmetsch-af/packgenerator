// «Mittagsrunde» (Noah «1a» 20.12.2026, Thread «Wi gaht's + Datenanalyse»)
export default {
  title: 'A third round at midday',
  lead: 'Between 11:00 and 18:00 the card of the day on Heute asks the midday round of «Wi gaht\'s?»: mood and battery, one after the other, like in the evening. A message at 13:00 can remind you.',
  points: [
    { text: 'The «Midday round» sits at the top of the card of the day between 11:00 and 18:00 (mood and battery; with more questions switched on also head, shoulders and pull outdoors)', go: { href: '#/', where: 'Heute, card of the day, part «Day».' } },
    { text: 'The card «Daily» has a new message «Midday» at 13:00, off until you switch it on, not on a day you answered at noon', go: { href: '#/me/push', where: 'Ich, reminders on the phone, card «Daily».' } },
  ],
  test: [
    'Open Heute between 11:00 and 18:00: the card of the day starts with the «Midday round». Tap an answer for the mood: the battery follows; after the second one it says «Done for now.»',
    'Open Ich › Reminders on the phone, card «Daily»: switch «Midday» on and set a time; it rings once a day and not after you answered at noon.',
  ],
  de: {
    'A third round at midday': 'Eine dritte Runde am Mittag',
    'Between 11:00 and 18:00 the card of the day on Heute asks the midday round of «Wi gaht\'s?»: mood and battery, one after the other, like in the evening. A message at 13:00 can remind you.': 'Zwischen 11 und 18 Uhr fragt die Tageskarte auf Heute die Mittags-Runde von «Wi gaht\'s?»: Stimmung und Akku, eine Frage nach der anderen wie am Abend. Eine Mitteilung um 13:00 kann dich erinnern.',
    'The «Midday round» sits at the top of the card of the day between 11:00 and 18:00 (mood and battery; with more questions switched on also head, shoulders and pull outdoors)': 'Die «Mittags-Runde» steht zwischen 11 und 18 Uhr oben in der Tageskarte (Stimmung und Akku; mit mehr eingeschalteten Fragen auch Kopf, Schultern und Zug nach draussen)',
    'Heute, card of the day, part «Day».': 'Heute, Tageskarte, Teil «Tag».',
    'The card «Daily» has a new message «Midday» at 13:00, off until you switch it on, not on a day you answered at noon': 'Die Karte «Täglich» hat eine neue Mitteilung «Mittag» um 13:00, aus bis du sie einschaltest, nicht an einem Tag, an dem du mittags geantwortet hast',
    'Ich, reminders on the phone, card «Daily».': 'Ich, Erinnerungen aufs Handy, Karte «Täglich».',
    'Open Heute between 11:00 and 18:00: the card of the day starts with the «Midday round». Tap an answer for the mood: the battery follows; after the second one it says «Done for now.»': 'Öffne Heute zwischen 11 und 18 Uhr: die Tageskarte beginnt mit der «Mittags-Runde». Tippe eine Antwort bei der Stimmung: der Akku folgt; nach der zweiten steht «Für jetzt geschafft.»',
    'Open Ich › Reminders on the phone, card «Daily»: switch «Midday» on and set a time; it rings once a day and not after you answered at noon.': 'Öffne Ich › Erinnerungen aufs Handy, Karte «Täglich»: schalte «Mittag» ein und stelle eine Zeit; es klingelt einmal am Tag und nicht, wenn du mittags schon geantwortet hast.',
  },
};
