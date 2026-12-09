// «Das genaue Wort zuerst» (Noah «1a» 09.12.2026, Navigations-Test): die Suche stellt die Seite vorn, die so heisst wie das Suchwort, und Enter öffnet die erste Zeile
export default {
  title: 'Search: the exact word first',
  lead: 'The page that is named like your search word now stands first, and Enter opens the first row you see.',
  points: [
    { text: 'In the search the page with exactly the name you typed comes first («Training», «Ziele», «Favoriten»), then a page that used to have this name («Plan anpassen» leads to the weekly plan), then names that start with the word', go: { href: '#/', where: 'Today, the search field.' } },
    { text: 'On the computer Enter opens the first row on the screen, not another page', go: { href: '#/', where: 'Today, the search field.' } },
  ],
  small: [],
  test: [
    'Open the search and type «Training»: the page «Training» stands first.',
    'Type «Plan anpassen» and press Enter: the weekly plan opens.',
  ],
  ohneBild: 'The pictures of the pull request (phone, laptop) show the results before and after.',
  since: [],
  de: {
    'Search: the exact word first': 'Suche: das genaue Wort zuerst',
    'The page that is named like your search word now stands first, and Enter opens the first row you see.': 'Die Seite, die so heisst wie dein Suchwort, steht jetzt vorn, und Enter öffnet die erste Zeile, die du siehst.',
    'In the search the page with exactly the name you typed comes first («Training», «Ziele», «Favoriten»), then a page that used to have this name («Plan anpassen» leads to the weekly plan), then names that start with the word': 'In der Suche steht die Seite mit genau dem Namen, den du getippt hast, zuerst («Training», «Ziele», «Favoriten»), danach eine Seite, die früher so hiess («Plan anpassen» führt zum Wochenplan), danach Namen, die mit dem Wort beginnen',
    'Today, the search field.': 'Heute, das Suchfeld.',
    'On the computer Enter opens the first row on the screen, not another page': 'Am Computer öffnet Enter die erste Zeile auf dem Bildschirm und nicht eine andere Seite',
    'Open the search and type «Training»: the page «Training» stands first.': 'Öffne die Suche und tippe «Training»: Die Seite «Training» steht zuerst.',
    'Type «Plan anpassen» and press Enter: the weekly plan opens.': 'Tippe «Plan anpassen» und drücke Enter: Der Wochenplan öffnet sich.',
    'The pictures of the pull request (phone, laptop) show the results before and after.': 'Die Bilder des Pull Requests (Handy, Laptop) zeigen die Ergebnisse vorher und nachher.',
  },
};
