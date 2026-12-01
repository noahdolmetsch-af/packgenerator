// «Vergangene Updates besser dokumentieren» (Noah «1a 2a 3a 4a 5a» 30.11.2026), Paket A: «Warum» pro Update und «Das hat sich hier geändert»
export default {
  title: 'Why an update was built',
  lead: 'Every update says why it was built and what you decided, and every page lists its latest updates.',
  points: [
    { text: 'Under every update in Me › What is new stands «Why» and «What you decided», taken from the update’s own files', go: { href: '#/me/news', where: 'Me › What is new, under an opened update in «All versions».' } },
    { text: 'The question mark of a page has a closed line «What changed here» with the three newest updates that touch this page', go: { href: '#/gear', where: 'The question mark at the top of a page, the closed line «What changed here».' } },
  ],
  small: [{ box: 'new', text: 'An update opens in Me › What is new from the line «What changed here», found by its PR number' }],
  test: [
    'Open Me › What is new, tap «All versions» and open an update from the days below: under its points stand «Why» and «What you decided».',
    'Open Gear and tap the question mark at the top: a closed line «What changed here» lists up to three updates.',
    'Tap the line, then one of its rows: Me › What is new opens at exactly that update.',
  ],
  since: [],
  de: {
    'Why an update was built': 'Warum ein Update gebaut wurde',
    'Every update says why it was built and what you decided, and every page lists its latest updates.': 'Jedes Update sagt, warum es gebaut wurde und was du entschieden hast, und jede Seite nennt ihre neuesten Updates.',
    'Under every update in Me › What is new stands «Why» and «What you decided», taken from the update’s own files': 'Unter jedem Update in Ich › Was ist neu stehen «Warum» und «Das hast du entschieden», aus den eigenen Dateien des Updates',
    'Me › What is new, under an opened update in «All versions».': 'Ich › Was ist neu, unter einem geöffneten Update in «Alle Versionen».',
    'The question mark of a page has a closed line «What changed here» with the three newest updates that touch this page': 'Das Fragezeichen einer Seite hat eine geschlossene Zeile «Das hat sich hier geändert» mit den drei neuesten Updates, die diese Seite betreffen',
    'The question mark at the top of a page, the closed line «What changed here».': 'Das Fragezeichen oben auf einer Seite, die geschlossene Zeile «Das hat sich hier geändert».',
    'An update opens in Me › What is new from the line «What changed here», found by its PR number': 'Ein Update öffnet sich in Ich › Was ist neu aus der Zeile «Das hat sich hier geändert», gefunden über seine PR-Nummer',
    'Open Me › What is new, tap «All versions» and open an update from the days below: under its points stand «Why» and «What you decided».': 'Öffne Ich › Was ist neu, tippe auf «Alle Versionen» und öffne ein Update aus den Tagen darunter: Unter seinen Punkten stehen «Warum» und «Das hast du entschieden».',
    'Open Gear and tap the question mark at the top: a closed line «What changed here» lists up to three updates.': 'Öffne Material und tippe oben auf das Fragezeichen: Eine geschlossene Zeile «Das hat sich hier geändert» nennt bis zu drei Updates.',
    'Tap the line, then one of its rows: Me › What is new opens at exactly that update.': 'Tippe auf die Zeile, dann auf eine ihrer Zeilen: Ich › Was ist neu öffnet sich genau bei diesem Update.',
  },
};
