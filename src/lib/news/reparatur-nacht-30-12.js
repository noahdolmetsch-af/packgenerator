// Reparatur nach PR 2746: «Mehr» unter einer Erinnerung hat wieder den Pfeil aller zugeklappten Zeilen (30.12.2026)
export default {
  title: 'The word «More» under a reminder has its arrow again',
  lead: 'On the page Reminders on the phone the word «More» under a daily message is a folded line. Like every folded line of the app it now has an arrow.',
  points: [
    { text: 'On Reminders on the phone «More» under a daily message has an arrow, so you see that a line folds', go: { href: '#/me/push', where: 'Reminders on the phone, the word «More» under a daily message.' } },
  ],
  small: [],
  test: [
    'Open Reminders on the phone: under a daily message the word «More» has a small arrow.',
    'Tap «More»: the rest of the hint opens and the word goes away.',
  ],
  since: [],
  ohneBild: 'A repair of one small arrow; the page looks the same otherwise.',
  de: {
    'The word «More» under a reminder has its arrow again': 'Das Wort «Mehr» unter einer Erinnerung hat wieder seinen Pfeil',
    'On the page Reminders on the phone the word «More» under a daily message is a folded line. Like every folded line of the app it now has an arrow.': 'Auf der Seite Erinnerungen aufs Handy ist das Wort «Mehr» unter einer Tagesmeldung eine zugeklappte Zeile. Wie jede zugeklappte Zeile der App hat sie jetzt einen Pfeil.',
    'On Reminders on the phone «More» under a daily message has an arrow, so you see that a line folds': 'Auf Erinnerungen aufs Handy hat «Mehr» unter einer Tagesmeldung einen Pfeil, so siehst du, dass die Zeile aufklappt',
    'Reminders on the phone, the word «More» under a daily message.': 'Erinnerungen aufs Handy, das Wort «Mehr» unter einer Tagesmeldung.',
    'Open Reminders on the phone: under a daily message the word «More» has a small arrow.': 'Öffne Erinnerungen aufs Handy: unter einer Tagesmeldung hat das Wort «Mehr» einen kleinen Pfeil.',
    'Tap «More»: the rest of the hint opens and the word goes away.': 'Tippe «Mehr»: der Rest des Hinweises klappt auf und das Wort verschwindet.',
  },
};
