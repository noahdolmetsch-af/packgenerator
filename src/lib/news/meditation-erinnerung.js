// «Erinnerung zum Sitzen» (Noah 13.12.2026): a daily meditation reminder in the card «Täglich»
export default {
  title: 'A quiet reminder to sit',
  lead: 'Every morning at 6:45 the phone reminds you to meditate, unless you already did today.',
  points: [
    { text: 'Switch on «Meditation» in the card «Täglich»; with the morning question at the same time it is one message', go: { href: '#/me/push', where: 'Me › Reminders on the phone › «Daily» › «Meditation».' } },
  ],
  small: [{ box: 'new', text: 'Choose your own time; on a day with a session of the meditation the message stays away' }],
  test: [
    'Open Me › Reminders on the phone, switch on «Meditation» in «Daily»: the time shows 06:45.',
    'Change the time to 06:30: it is still 06:30 after you reload the page.',
  ],
  since: [],
  de: {
    'A quiet reminder to sit': 'Eine leise Erinnerung zum Sitzen',
    'Every morning at 6:45 the phone reminds you to meditate, unless you already did today.': 'Jeden Morgen um 6:45 erinnert dich das Handy ans Meditieren, ausser du hast heute schon meditiert.',
    'Switch on «Meditation» in the card «Täglich»; with the morning question at the same time it is one message': 'Schalte «Meditation» in der Karte «Täglich» ein; zusammen mit der Frage am Morgen zur gleichen Zeit wird es eine Mitteilung',
    'Me › Reminders on the phone › «Daily» › «Meditation».': 'Ich › Erinnerungen aufs Handy › «Täglich» › «Meditation».',
    'Choose your own time; on a day with a session of the meditation the message stays away': 'Wähle deine eigene Zeit; an einem Tag mit einer Sitzung kommt die Mitteilung nicht',
    'Open Me › Reminders on the phone, switch on «Meditation» in «Daily»: the time shows 06:45.': 'Öffne Ich › Erinnerungen aufs Handy und schalte «Meditation» bei «Täglich» ein: die Zeit zeigt 06:45.',
    'Change the time to 06:30: it is still 06:30 after you reload the page.': 'Stelle die Zeit auf 06:30: nach dem Neuladen steht sie noch auf 06:30.',
  },
};
