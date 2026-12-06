// «Touren am Handy: Liste zuerst» (Noah «1-5a» 05.12.2026, Design-Analyse «Design-Potenzial», Bereich 4)
export default {
  title: 'Trips: the list first',
  lead: 'On the phone the trips stand right under the title; search and filter are one button, and the fixed bar «New trip» is gone.',
  points: [
    { text: 'Touren on the phone: the trips come first, the race row and the dream row follow after the list', go: { href: '#/trips', where: 'Touren: the cards of your trips start right under the links.' } },
    { text: 'Search and the four filter buttons are one button «Suchen und filtern» above «Meine Touren»; it opens the field and the buttons', go: { href: '#/trips', where: 'Touren: the button above «Meine Touren».' } },
    { text: 'The fixed bar «New trip» at the bottom is gone; «New trip» stays in the «+» on top and in the head of «Geplant»', go: { href: '#/trips', where: 'Touren: the link in the head of «Geplant».' } },
  ],
  small: [{ box: 'new', text: 'The filter button shows how many filters are on' }],
  test: [
    'Open Touren on the phone: below the title and the links, your trips follow at once, not the search field.',
    'Scroll down to «Meine Touren»: above it stands the button «Suchen und filtern»; tap it, type a word, the list is filtered.',
    'At the bottom of Touren no bar «Neue Tour» covers the list any more.',
  ],
  since: [],
  de: {
    'Trips: the list first': 'Touren: die Liste zuerst',
    'On the phone the trips stand right under the title; search and filter are one button, and the fixed bar «New trip» is gone.': 'Am Handy stehen die Touren gleich unter dem Titel, Suche und Filter sind ein Knopf, und die feste Leiste «Neue Tour» ist weg.',
    'Touren on the phone: the trips come first, the race row and the dream row follow after the list': 'Touren am Handy: zuerst die Touren, die Rennen-Zeile und die Traum-Zeile folgen nach der Liste',
    'Touren: the cards of your trips start right under the links.': 'Touren: Die Karten deiner Touren beginnen gleich unter den Links.',
    'Search and the four filter buttons are one button «Suchen und filtern» above «Meine Touren»; it opens the field and the buttons': 'Suche und die vier Filterknöpfe sind ein Knopf «Suchen und filtern» über «Meine Touren»; er öffnet das Feld und die Knöpfe',
    'Touren: the button above «Meine Touren».': 'Touren: der Knopf über «Meine Touren».',
    'The fixed bar «New trip» at the bottom is gone; «New trip» stays in the «+» on top and in the head of «Geplant»': 'Die feste Leiste «Neue Tour» unten ist weg; «Neue Tour» bleibt im «+» oben und im Kopf von «Geplant»',
    'Touren: the link in the head of «Geplant».': 'Touren: der Link im Kopf von «Geplant».',
    'The filter button shows how many filters are on': 'Der Filterknopf zeigt, wie viele Filter an sind',
    'Open Touren on the phone: below the title and the links, your trips follow at once, not the search field.': 'Öffne Touren am Handy: Unter dem Titel und den Links folgen gleich deine Touren, nicht das Suchfeld.',
    'Scroll down to «Meine Touren»: above it stands the button «Suchen und filtern»; tap it, type a word, the list is filtered.': 'Scrolle zu «Meine Touren»: Darüber steht der Knopf «Suchen und filtern»; tippe ihn an, schreibe ein Wort, die Liste wird gefiltert.',
    'At the bottom of Touren no bar «Neue Tour» covers the list any more.': 'Unten auf Touren deckt keine Leiste «Neue Tour» die Liste mehr.',
  },
};
