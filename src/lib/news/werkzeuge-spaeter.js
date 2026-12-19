// «Seltene Werkzeuge erst bei Bedarf» (Noah «3b» 19.12.2026, Thread «App kleiner und schlanker machen»)
export default {
  title: 'The app takes less room on your phone',
  lead: 'The PDF reader and the photo converter are no longer stored in advance, only when you use them the first time.',
  points: [
    { text: 'About 3 MB less in the app files, and every update downloads less', go: { href: '#/me/data', where: 'Me › Data and backup › «Storage on this device».' } },
  ],
  small: [{ box: 'new', text: 'The first PDF in a note and the first iPhone photo need the internet once; after that they work offline too' }],
  test: [
    'Open Me › Data and backup › «Storage on this device» and measure: «App files» is smaller than before.',
    'Add a PDF to a note while online: it opens as before.',
  ],
  since: [],
  de: {
    'The app takes less room on your phone': 'Die App braucht weniger Platz auf deinem Handy',
    'The PDF reader and the photo converter are no longer stored in advance, only when you use them the first time.': 'Der PDF-Leser und der Foto-Umwandler werden nicht mehr im Voraus gespeichert, sondern erst, wenn du sie das erste Mal brauchst.',
    'About 3 MB less in the app files, and every update downloads less': 'Etwa 3 MB weniger in den App-Dateien, und jedes Update lädt weniger herunter',
    'Me › Data and backup › «Storage on this device».': 'Ich › Daten und Backup › «Speicher auf diesem Gerät».',
    'The first PDF in a note and the first iPhone photo need the internet once; after that they work offline too': 'Das erste PDF in einer Notiz und das erste iPhone-Foto brauchen einmal Internet; danach gehen sie auch ohne',
    'Open Me › Data and backup › «Storage on this device» and measure: «App files» is smaller than before.': 'Öffne Ich › Daten und Backup › «Speicher auf diesem Gerät» und miss: «App-Dateien» ist kleiner als vorher.',
    'Add a PDF to a note while online: it opens as before.': 'Hänge mit Internet ein PDF an eine Notiz: Es öffnet sich wie vorher.',
  },
};
