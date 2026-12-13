// «Täglich» (Noah «1a 2a 3a 4a 5a» 13.12.2026, Thread «Wi gaht's + Datenanalyse»): one card for the daily reminders, with a morning message
export default {
  title: 'One card for your daily reminders',
  lead: 'Under Ich › Reminders on the phone a new card «Daily» holds the messages that come every day: the morning (6:45) and the evening (20:30). Both start switched off, each has its own time.',
  points: [
    { text: 'New: a message every morning at the time you set, «Good morning – how did you sleep?», one tap; it stays away on a day you already answered', go: { href: '#/me/push', where: 'Ich, Reminders on the phone, card «Daily».' } },
    { text: 'The evening question moved into the same card; two daily messages at the same time arrive as one', go: { href: '#/me/push', where: 'Ich, Reminders on the phone, card «Daily».' } },
  ],
  test: [
    'Open Ich › Reminders on the phone: the card «Daily» stands above «Which reminders», with «Morning» and «Evening», both off.',
    'Switch «Morning» on: a time row appears with 6:45; change it to 7:15, reload the page: 7:15 is still there. The old fold «Everyday life» no longer lists the evening question.',
  ],
  de: {
    'One card for your daily reminders': 'Eine Karte für deine täglichen Erinnerungen',
    'Under Ich › Reminders on the phone a new card «Daily» holds the messages that come every day: the morning (6:45) and the evening (20:30). Both start switched off, each has its own time.': 'Unter Ich › Erinnerungen aufs Handy steht eine neue Karte «Täglich» mit den Mitteilungen, die jeden Tag kommen: Morgen (6:45) und Abend (20:30). Beide sind zu Beginn aus, jede hat ihre eigene Zeit.',
    'New: a message every morning at the time you set, «Good morning – how did you sleep?», one tap; it stays away on a day you already answered': 'Neu: jeden Morgen zur gewählten Zeit eine Mitteilung «Guten Morgen – wie hast du geschlafen?», ein Tipp; an einem Tag, an dem du schon geantwortet hast, bleibt sie weg',
    'Ich, Reminders on the phone, card «Daily».': 'Ich, Erinnerungen aufs Handy, Karte «Täglich».',
    'The evening question moved into the same card; two daily messages at the same time arrive as one': 'Die Abendfrage ist in dieselbe Karte gezogen; zwei tägliche Mitteilungen zur gleichen Zeit kommen als eine',
    'Open Ich › Reminders on the phone: the card «Daily» stands above «Which reminders», with «Morning» and «Evening», both off.': 'Öffne Ich › Erinnerungen aufs Handy: die Karte «Täglich» steht über «Welche Erinnerungen», mit «Morgen» und «Abend», beide aus.',
    'Switch «Morning» on: a time row appears with 6:45; change it to 7:15, reload the page: 7:15 is still there. The old fold «Everyday life» no longer lists the evening question.': 'Schalte «Morgen» ein: eine Zeitzeile erscheint mit 6:45; ändere sie auf 7:15 und lade die Seite neu: 7:15 steht noch da. Die Gruppe «Alltag» führt die Abendfrage nicht mehr auf.',
  },
};
