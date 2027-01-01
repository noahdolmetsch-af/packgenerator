// «Rhythmus-Erinnerung» (Noah «alles umsetzen» 01.01.2027, Thread «Flow-Startseite mit impeccable testen»): eine leise Nachricht, wenn das Übliche des Tages noch offen ist
export default {
  title: 'Your rhythm reminder',
  lead: 'On a weekday when you usually do the same thing and it is still open, one quiet message reminds you.',
  points: [
    { text: 'New switch «Your rhythm» in «Daily» (off at the start, 17:00): «On Fridays you usually do «Gym». Today it is still open.»', go: { href: '#/me/push', where: 'Reminders › On the phone › Daily › Your rhythm.' } },
    { text: 'The app works it out on your phone from your ticks of the last 8 weeks; nothing about your body is in the message', go: { href: '#/me/push', where: 'Reminders › On the phone › Daily › Your rhythm.' } },
  ],
  small: [],
  test: [
    'Open Reminders › On the phone and switch on «Your rhythm» in «Daily».',
    'Set a time; it stands under the switch.',
    'Tick the usual activity of today: the message of today drops out.',
  ],
  since: [],
  de: {
    'Your rhythm reminder': 'Rhythmus-Erinnerung',
    'On a weekday when you usually do the same thing and it is still open, one quiet message reminds you.': 'An einem Wochentag, an dem du meistens dasselbe machst und es noch offen ist, erinnert dich eine leise Nachricht.',
    'New switch «Your rhythm» in «Daily» (off at the start, 17:00): «On Fridays you usually do «Gym». Today it is still open.»': 'Neuer Schalter «Dein Rhythmus» in «Täglich» (am Anfang aus, 17:00): «Freitags machst du meist «Gym». Heute ist es noch offen.»',
    'Reminders › On the phone › Daily › Your rhythm.': 'Erinnerungen › Aufs Handy › Täglich › Dein Rhythmus.',
    'The app works it out on your phone from your ticks of the last 8 weeks; nothing about your body is in the message': 'Die App rechnet es auf deinem Handy aus deinen Haken der letzten 8 Wochen; nichts über deinen Körper steht in der Nachricht',
    'Open Reminders › On the phone and switch on «Your rhythm» in «Daily».': 'Öffne Erinnerungen › Aufs Handy und schalte in «Täglich» «Dein Rhythmus» ein.',
    'Set a time; it stands under the switch.': 'Stelle eine Zeit ein; sie steht unter dem Schalter.',
    'Tick the usual activity of today: the message of today drops out.': 'Hake die übliche Aktivität von heute ab: die Nachricht von heute fällt weg.',
  },
};
