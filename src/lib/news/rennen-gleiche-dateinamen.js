// «Mehrere GPX-Dateien im Rennen» (Noah 15.12.2026, Gloria-Rennen): files with the same name were all read as the first one
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Prepare», card «Route and stops». The tab lives inside a race, so it cannot light up on the list of races.' };
export default {
  ohneBild: 'The card «Route and stops» lives inside a single race, which the picture tool cannot open from the list of races.',
  title: 'Several route files in a race',
  lead: 'Route files that have the same name are now all read and joined, not the first one again and again.',
  points: [
    { text: 'When you load several GPX files for a race, every file counts, even if two or three of them carry the same file name', go: WHERE },
    { text: 'Under «Load other route files» a line now says: choose all files at once, because loading again replaces the route shown', go: WHERE },
  ],
  test: [
    'Open a race under Trips › Races, the tab «Prepare», the card «Route and stops». Load two or three GPX files at once. The table «Sector» shows one row per file, and the route is as long as all files together.',
    'Check the km at the top of the card: they are the sum of the rows in the table «Sector», not the length of one file three times.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Prepare», card «Route and stops». The tab lives inside a race, so it cannot light up on the list of races.': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Vorbereiten», Karte «Route und Stopps». Der Reiter liegt im Rennen, deshalb leuchtet er auf der Liste der Rennen nicht.',
    'The card «Route and stops» lives inside a single race, which the picture tool cannot open from the list of races.': 'Die Karte «Route und Stopps» liegt in einem einzelnen Rennen, das das Bilder-Werkzeug von der Liste der Rennen aus nicht öffnen kann.',
    'Several route files in a race': 'Mehrere Routendateien im Rennen',
    'Route files that have the same name are now all read and joined, not the first one again and again.': 'Routendateien mit demselben Namen werden jetzt alle gelesen und zusammengesetzt, nicht immer wieder die erste.',
    'When you load several GPX files for a race, every file counts, even if two or three of them carry the same file name': 'Wenn du für ein Rennen mehrere GPX-Dateien lädst, zählt jede Datei, auch wenn zwei oder drei denselben Dateinamen tragen',
    'Under «Load other route files» a line now says: choose all files at once, because loading again replaces the route shown': 'Unter «Andere Routendateien laden» steht jetzt eine Zeile: Wähle alle Dateien auf einmal, denn noch einmal laden ersetzt die gezeigte Strecke',
    'Open a race under Trips › Races, the tab «Prepare», the card «Route and stops». Load two or three GPX files at once. The table «Sector» shows one row per file, and the route is as long as all files together.': 'Öffne ein Rennen unter Touren › Rennen, den Reiter «Vorbereiten», die Karte «Route und Stopps». Lade zwei oder drei GPX-Dateien auf einmal. Die Tabelle «Sektor» zeigt eine Zeile pro Datei, und die Route ist so lang wie alle Dateien zusammen.',
    'Check the km at the top of the card: they are the sum of the rows in the table «Sector», not the length of one file three times.': 'Prüfe die Kilometer oben in der Karte: Sie sind die Summe der Zeilen in der Tabelle «Sektor», nicht die Länge einer Datei dreimal.',
  },
};
