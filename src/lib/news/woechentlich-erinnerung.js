// «Wöchentlich» (Noah 13.12.2026 «1-5a», Teil 2c; «ja» 16.12.2026): Sonntag 18:00 «Nächste Woche planen» und die Statuszeile auf der Wochenkarte von Heute
export default {
  title: 'A Sunday reminder to plan the next week',
  lead: 'On Sunday at 18:00 the phone can remind you to plan the next week, and the week card on Today says whether it is planned.',
  points: [
    { text: 'New switch «Weekly» in the card «Daily»: every Sunday at the time you set (18:00 at the start) one message «Plan next week». It stays away when the next week is planned already', go: { href: '#/me/push', where: 'Me › Reminders on the phone, card «Daily».' } },
    { text: 'The week card on Today (Sunday from 17:00 to Monday noon) has one more line: «Next week is planned.» or «Next week is not planned yet.»', go: { href: '#/', where: 'Today, the week card on Sunday evening.' } },
  ],
  small: [],
  test: [
    'Open Me › Reminders on the phone and find «Weekly» in the card «Daily»: it is off at the start. Switch it on: it shows 18:00 and you can set your own time.',
    'On Sunday evening open Today: the week card says whether the next week is planned. Tap «Plan next week», finish the planning with «Done»: the line now says «Next week is planned.»',
  ],
  since: [],
  de: {
    'A Sunday reminder to plan the next week': 'Eine Sonntags-Erinnerung zum Planen der nächsten Woche',
    'On Sunday at 18:00 the phone can remind you to plan the next week, and the week card on Today says whether it is planned.': 'Sonntags um 18:00 kann dich das Handy ans Planen der nächsten Woche erinnern, und die Wochenkarte auf Heute sagt, ob sie geplant ist.',
    'New switch «Weekly» in the card «Daily»: every Sunday at the time you set (18:00 at the start) one message «Plan next week». It stays away when the next week is planned already': 'Neuer Schalter «Wöchentlich» in der Karte «Täglich»: jeden Sonntag zu der Zeit, die du wählst (am Anfang 18:00), eine Nachricht «Nächste Woche planen». Sie bleibt weg, wenn die nächste Woche schon geplant ist.',
    'Me › Reminders on the phone, card «Daily».': 'Ich › Erinnerungen aufs Handy, Karte «Täglich».',
    'The week card on Today (Sunday from 17:00 to Monday noon) has one more line: «Next week is planned.» or «Next week is not planned yet.»': 'Die Wochenkarte auf Heute (Sonntag ab 17:00 bis Montag Mittag) hat eine Zeile mehr: «Die nächste Woche ist geplant.» oder «Die nächste Woche ist noch nicht geplant.»',
    'Today, the week card on Sunday evening.': 'Heute, die Wochenkarte am Sonntagabend.',
    'Open Me › Reminders on the phone and find «Weekly» in the card «Daily»: it is off at the start. Switch it on: it shows 18:00 and you can set your own time.': 'Öffne Ich › Erinnerungen aufs Handy und such «Wöchentlich» in der Karte «Täglich»: Am Anfang ist er aus. Schalte ihn ein: Er zeigt 18:00, und du kannst eine eigene Zeit wählen.',
    'On Sunday evening open Today: the week card says whether the next week is planned. Tap «Plan next week», finish the planning with «Done»: the line now says «Next week is planned.»': 'Öffne am Sonntagabend Heute: Die Wochenkarte sagt, ob die nächste Woche geplant ist. Tipp auf «Nächste Woche planen», schliesse die Planung mit «Fertig» ab: Die Zeile sagt jetzt «Die nächste Woche ist geplant.»',
  },
};
