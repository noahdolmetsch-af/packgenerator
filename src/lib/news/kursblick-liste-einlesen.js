// «Kursblick» Übungsdepot (Noah 24.11.2026 «mit stückzahlen»): read a list of titles with pieces and prices into a portfolio
export default {
  title: 'Kursblick: read a list into a portfolio',
  lead: 'Instead of writing every buy by hand, you can now read a whole list of titles with pieces and prices into a portfolio at once.',
  points: [
    { text: 'In the journal tap «Read in a list»: choose a file (CSV or text) or paste lines like NESN.SW;100;90.5 (title, pieces, price in francs)', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
    { text: 'The price is optional: without one, the close of the day you choose is used', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
    { text: 'Each title becomes an «Opening» purchase that counts from the day you choose; reading the same list twice does not double anything, and you can undo it', go: { href: '#/kurse/portfolio', steps: [{ sel: '.kseg' }] } },
  ],
  small: [{ box: 'new', text: 'The file is read on your device only: nothing of it is sent anywhere' }],
  test: ['Open Kursblick › «Portfolio», add a practice portfolio and tap «Read in a list».', 'Paste NESN.SW;100;90.5 and choose a day: it says «1 line ready». Tap «Read in».', 'Read the same line again: it says nothing new was read in.'],
  since: [],
  de: {
    'Kursblick: read a list into a portfolio': 'Kursblick: eine Liste in ein Depot einlesen',
    'Instead of writing every buy by hand, you can now read a whole list of titles with pieces and prices into a portfolio at once.': 'Statt jeden Kauf von Hand einzutragen, kannst du jetzt eine ganze Liste von Titeln mit Stück und Preisen auf einmal in ein Depot einlesen.',
    'In the journal tap «Read in a list»: choose a file (CSV or text) or paste lines like NESN.SW;100;90.5 (title, pieces, price in francs)': 'Tippe im Journal auf «Liste einlesen»: Wähle eine Datei (CSV oder Text) oder füge Zeilen ein wie NESN.SW;100;90.5 (Titel, Stück, Preis in Franken)',
    'The price is optional: without one, the close of the day you choose is used': 'Der Preis ist frei: Ohne Preis gilt der Schlusskurs des Tages, den du wählst',
    'Each title becomes an «Opening» purchase that counts from the day you choose; reading the same list twice does not double anything, and you can undo it': 'Jeder Titel wird ein Kauf «Eröffnung», der ab dem gewählten Tag zählt; dieselbe Liste zweimal einzulesen verdoppelt nichts, und du kannst es rückgängig machen',
    'The file is read on your device only: nothing of it is sent anywhere': 'Die Datei wird nur auf deinem Gerät gelesen: Nichts davon wird irgendwohin gesendet',
    'Open Kursblick › «Portfolio», add a practice portfolio and tap «Read in a list».': 'Öffne Kursblick › «Depot», leg ein Übungsdepot an und tippe auf «Liste einlesen».',
    'Paste NESN.SW;100;90.5 and choose a day: it says «1 line ready». Tap «Read in».': 'Füge NESN.SW;100;90.5 ein und wähle einen Tag: Es sagt «1 Zeile bereit». Tippe auf «Einlesen».',
    'Read the same line again: it says nothing new was read in.': 'Lies dieselbe Zeile nochmals ein: Es sagt, dass nichts Neues eingelesen wurde.',
  },
};
