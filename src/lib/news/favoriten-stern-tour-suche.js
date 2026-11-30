// «Stern an Packseite und Tour, Suche mit Favoriten» (Noah 29.11.2026 «b», Thread «Lieblingsinhalte besser sichtbar machen»): ein Thema, ein PR
export default {
  title: 'Favourites on the packing page, on a tour and in the search',
  lead: 'A tour and its packing list get a star in their head, and the search shows your favourites and the pages opened lately before you type.',
  points: [
    { text: 'Open a trip: the star beside «Tour path» makes the packing list (on the step «Prepare») or the tour (on every other step) a favourite', go: { href: '#/pack?day', steps: [{ sel: '[data-fav-star]' }] } },
    { text: 'A favourite tour on Today says when it is and how much is packed: «In 5 days · 12 of 20 packed»', go: { href: '#/', steps: [{ sel: '[data-pins-tile]' }] } },
    { text: 'Open the search before you type: your favourites come first, then the pages opened lately', go: { href: '#/', where: 'The magnifier at the top › your favourites and «Opened lately» stand above the topics.' } },
  ],
  small: [{ box: 'nicer', text: 'The star of a tour sits in the head, so it never hides beside the pencil on a phone' }],
  test: [
    'Open a trip on the step «Prepare» and tap the star right of «Tour path»: the note says that the packing list is a favourite now. Open Today: it stands in the line of favourites with «12 of 20 packed».',
    'Open the same trip on «After» or «Evaluation» and tap the star: the tour itself is a favourite now; on Today the chip says «In 5 days». Tap the star again: it is gone, «Undo» brings it back.',
    'Tap the magnifier at the top before you type anything: «Favourites» stand first (five rows and «All n ›»), then «Opened lately», then the topics.',
  ],
  since: [],
  de: {
    'Favourites on the packing page, on a tour and in the search': 'Favoriten bei Packliste, Tour und in der Suche',
    'A tour and its packing list get a star in their head, and the search shows your favourites and the pages opened lately before you type.': 'Eine Tour und ihre Packliste bekommen einen Stern im Kopf, und die Suche zeigt vor dem Tippen deine Favoriten und die zuletzt geöffneten Seiten.',
    'Open a trip: the star beside «Tour path» makes the packing list (on the step «Prepare») or the tour (on every other step) a favourite': 'Öffne eine Tour: der Stern neben «Tour-Pfad» macht die Packliste (im Schritt «Vorbereiten») oder die Tour (in jedem anderen Schritt) zum Favoriten',
    'A favourite tour on Today says when it is and how much is packed: «In 5 days · 12 of 20 packed»': 'Eine Favoriten-Tour auf Heute sagt, wann sie ist und wie viel gepackt ist: «In 5 Tagen · 12 von 20 gepackt»',
    'Open the search before you type: your favourites come first, then the pages opened lately': 'Öffne die Suche, bevor du tippst: zuerst deine Favoriten, dann die zuletzt geöffneten Seiten',
    'The magnifier at the top › your favourites and «Opened lately» stand above the topics.': 'Die Lupe oben › deine Favoriten und «Zuletzt geöffnet» stehen über den Themen.',
    'The star of a tour sits in the head, so it never hides beside the pencil on a phone': 'Der Stern einer Tour sitzt im Kopf, so versteckt er sich am Handy nie neben dem Stift',
    'Open a trip on the step «Prepare» and tap the star right of «Tour path»: the note says that the packing list is a favourite now. Open Today: it stands in the line of favourites with «12 of 20 packed».': 'Öffne eine Tour im Schritt «Vorbereiten» und tippe den Stern rechts von «Tour-Pfad»: die Meldung sagt, dass die Packliste jetzt ein Favorit ist. Öffne Heute: sie steht in der Zeile der Favoriten mit «12 von 20 gepackt».',
    'Open the same trip on «After» or «Evaluation» and tap the star: the tour itself is a favourite now; on Today the chip says «In 5 days». Tap the star again: it is gone, «Undo» brings it back.': 'Öffne dieselbe Tour bei «Danach» oder «Auswertung» und tippe den Stern: jetzt ist die Tour selbst ein Favorit; auf Heute sagt der Chip «In 5 Tagen». Tippe den Stern nochmals: er ist weg, «Rückgängig» holt ihn zurück.',
    'Tap the magnifier at the top before you type anything: «Favourites» stand first (five rows and «All n ›»), then «Opened lately», then the topics.': 'Tippe oben auf die Lupe, bevor du etwas tippst: zuerst «Favoriten» (fünf Zeilen und «Alle n ›»), dann «Zuletzt geöffnet», dann die Themen.',
  },
};
