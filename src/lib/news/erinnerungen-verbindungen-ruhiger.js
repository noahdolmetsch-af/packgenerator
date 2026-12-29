// «Erinnerungen aufs Handy und Verbindungen ruhiger» (Noah «1-5a» 29.12.2026, Impeccable-Test der wenig geprüften Bereiche, Funde 1 und 2)
export default {
  title: 'Reminders on the phone and Connections are calmer',
  lead: 'Each daily reminder shows one sentence and «More»; the set-ups of rarely used sources wait in one closed fold.',
  points: [
    { text: 'Reminders on the phone: each daily reminder shows its first sentence, the rest is behind «More»', go: { href: '#/me/push', steps: [{ sel: '[data-push-daily]' }] } },
    { text: 'Reminders on the phone: the wake-up call for the server sits in a closed fold «Set up once»', go: { href: '#/me/push', steps: [{ sel: '[data-push-cron-setup]' }] } },
    { text: 'Connections: Spielerplus, TrainingPeaks, calendar file, Fitbit file and Apple Health sit in one closed fold «More sources and files»', go: { href: '#/me/connections', steps: [{ sel: '[data-more-sources-sum]' }] } },
  ],
  small: [{ box: 'new', text: '«Plan in TrainingPeaks?» on the weekly plan opens the fold by itself' }],
  test: [
    'Open Ich › Reminders on the phone: each daily reminder has one sentence; tap «More» for the rest.',
    'Open Ich › Connections and tap «More sources and files»: Spielerplus, TrainingPeaks and the files are inside.',
  ],
  since: [],
  de: {
    'Reminders on the phone and Connections are calmer': 'Erinnerungen aufs Handy und Verbindungen sind ruhiger',
    'Each daily reminder shows one sentence and «More»; the set-ups of rarely used sources wait in one closed fold.': 'Jede tägliche Erinnerung zeigt einen Satz und «Mehr»; die Einrichtung selten genutzter Quellen wartet in einer zugeklappten Zeile.',
    'Reminders on the phone: each daily reminder shows its first sentence, the rest is behind «More»': 'Erinnerungen aufs Handy: Jede tägliche Erinnerung zeigt ihren ersten Satz, der Rest steht hinter «Mehr»',
    'Reminders on the phone: the wake-up call for the server sits in a closed fold «Set up once»': 'Erinnerungen aufs Handy: Der Weckruf für den Server steht in einer zugeklappten Zeile «Einmal einrichten»',
    'Connections: Spielerplus, TrainingPeaks, calendar file, Fitbit file and Apple Health sit in one closed fold «More sources and files»': 'Verbindungen: Spielerplus, TrainingPeaks, Kalender-Datei, Fitbit-Datei und Apple Health stehen in einer zugeklappten Zeile «Weitere Quellen und Dateien»',
    '«Plan in TrainingPeaks?» on the weekly plan opens the fold by itself': '«Plan in TrainingPeaks?» im Wochenplan öffnet die Zeile von selbst',
    'Open Ich › Reminders on the phone: each daily reminder has one sentence; tap «More» for the rest.': 'Öffne Ich › Erinnerungen aufs Handy: Jede tägliche Erinnerung hat einen Satz; tippe auf «Mehr» für den Rest.',
    'Open Ich › Connections and tap «More sources and files»: Spielerplus, TrainingPeaks and the files are inside.': 'Öffne Ich › Verbindungen und tippe auf «Weitere Quellen und Dateien»: Darin stehen Spielerplus, TrainingPeaks und die Dateien.',
  },
};
