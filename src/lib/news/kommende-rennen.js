// «Kommende Rennen» (Noah 29.11.2026 «1b 2a 3a 4a 5a»): die Rennen aus der Rennliste stehen unter «Kommende»
export default {
  title: 'Your coming races in one place',
  lead: 'The races you registered for and your favourites from the race atlas now stand under «Coming», next to your races of the app.',
  points: [
    { text: 'Touren › Rennen › Coming: the next race on top with the days to the start, then «Due next» (registration, bike service) and your race year as a line by month; your registered races stand big, favourites quieter', go: { href: '#/race', steps: [{ text: 'Open Coming' }] } },
    { text: 'A race of your list becomes a trip with a packing list only when you tap «Prepare»; «Undo» takes it back', go: { href: '#/race', steps: [{ text: 'Open Coming' }] } },
    { text: 'Races that overlap sit in a frame, with the two rest days counted like in the year line of the race atlas', go: { href: '#/race', steps: [{ text: 'Open Coming' }] } },
  ],
  test: [
    'Load your race list under Trips › Races › «Race atlas» and mark a race as registered and one as favourite.',
    'Open «Coming»: both races stand in your race year, the registered one big and the favourite quieter.',
    'Tap «Prepare» on a favourite: the race opens with its packing list. Tap «Undo»: it is gone again.',
  ],
  since: [],
  de: {
    'Your coming races in one place': 'Deine kommenden Rennen an einem Ort',
    'The races you registered for and your favourites from the race atlas now stand under «Coming», next to your races of the app.': 'Die Rennen, für die du angemeldet bist, und deine Favoriten aus dem Rennatlas stehen jetzt unter «Kommende», neben deinen Rennen der App.',
    'Touren › Rennen › Coming: the next race on top with the days to the start, then «Due next» (registration, bike service) and your race year as a line by month; your registered races stand big, favourites quieter': 'Touren › Rennen › Kommende: oben das nächste Rennen mit den Tagen bis zum Start, dann «Als Nächstes fällig» (Anmeldung, Velo-Service) und dein Rennjahr als Zeitleiste nach Monaten; angemeldete Rennen stehen gross, Favoriten ruhiger',
    'Open Coming': 'Kommende öffnen',
    'A race of your list becomes a trip with a packing list only when you tap «Prepare»; «Undo» takes it back': 'Ein Rennen deiner Liste wird erst mit «Vorbereiten» zu einer Reise mit Packliste; «Rückgängig» nimmt es zurück',
    'Races that overlap sit in a frame, with the two rest days counted like in the year line of the race atlas': 'Rennen, die sich überschneiden, stehen in einem Rahmen, mit den zwei Erholungstagen wie im Zeitstrahl des Rennatlas',
    'Load your race list under Trips › Races › «Race atlas» and mark a race as registered and one as favourite.': 'Lade deine Rennliste unter Touren › Rennen › «Rennatlas» und markiere ein Rennen als angemeldet und eines als Favorit.',
    'Open «Coming»: both races stand in your race year, the registered one big and the favourite quieter.': 'Öffne «Kommende»: Beide Rennen stehen in deinem Rennjahr, das angemeldete gross und der Favorit ruhiger.',
    'Tap «Prepare» on a favourite: the race opens with its packing list. Tap «Undo»: it is gone again.': 'Tippe bei einem Favoriten auf «Vorbereiten»: Das Rennen öffnet sich mit seiner Packliste. Tippe auf «Rückgängig»: Es ist wieder weg.',
  },
};
