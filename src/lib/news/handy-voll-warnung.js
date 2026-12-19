// «Warnung bei vollem Handy» (Noah «2a» 19.12.2026, Thread «App kleiner und schlanker machen»)
export default {
  title: 'A warning when your phone is nearly full',
  lead: 'When the phone has little room left, the app says so on Today and asks you to save a backup outside the app.',
  points: [
    { text: 'Less than 1.5 GB of room left: a quiet line on Today «Phone nearly full: save a backup now»', go: { href: '#/', where: 'Shows on Today only when the phone is nearly full and the app holds data.' } },
    { text: '«Storage on this device» now also says how much room the browser still allows', go: { href: '#/me/data', where: 'Me › Data and backup › «Storage on this device» › Measure storage.' } },
  ],
  small: [{ box: 'new', text: 'The line stays quiet in every other case' }],
  test: [
    'Open Me › Data and backup › «Storage on this device» and tap «Measure storage»: the copied line ends with «Room the browser allows».',
    'On a phone with plenty of room Today shows no new line.',
  ],
  since: [],
  de: {
    'A warning when your phone is nearly full': 'Eine Warnung, wenn dein Handy fast voll ist',
    'When the phone has little room left, the app says so on Today and asks you to save a backup outside the app.': 'Hat das Handy wenig Platz, sagt die App das auf Heute und bittet dich, ein Backup ausserhalb der App zu sichern.',
    'Less than 1.5 GB of room left: a quiet line on Today «Phone nearly full: save a backup now»': 'Weniger als 1,5 GB Platz übrig: eine ruhige Zeile auf Heute «Handy fast voll: Backup jetzt sichern»',
    'Shows on Today only when the phone is nearly full and the app holds data.': 'Erscheint auf Heute nur, wenn das Handy fast voll ist und die App Daten hat.',
    '«Storage on this device» now also says how much room the browser still allows': '«Speicher auf diesem Gerät» sagt jetzt auch, wie viel Platz der Browser noch erlaubt',
    'Me › Data and backup › «Storage on this device» › Measure storage.': 'Ich › Daten und Backup › «Speicher auf diesem Gerät» › Speicher messen.',
    'The line stays quiet in every other case': 'In allen anderen Fällen bleibt die Zeile still',
    'Open Me › Data and backup › «Storage on this device» and tap «Measure storage»: the copied line ends with «Room the browser allows».': 'Öffne Ich › Daten und Backup › «Speicher auf diesem Gerät» und tippe «Speicher messen»: Die kopierte Zeile enthält «Platz, den der Browser erlaubt».',
    'On a phone with plenty of room Today shows no new line.': 'Auf einem Handy mit viel Platz zeigt Heute keine neue Zeile.',
  },
};
