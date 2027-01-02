// «Zwei grosse Wege» (Noah «1-5a» 02.01.2027, Frage 1a): Touren beginnt mit «Neue Tour» und «Vorschläge»
export default {
  title: 'Trips start with two big ways',
  lead: 'At the top of Trips two big buttons show the two ways into a tour: «New trip» and «Suggestions».',
  points: [
    { text: '«New trip» is for the day you already know where to go; it opens the same window as before', go: { href: '#/trips', steps: [{ sel: '[data-zwei-wege] [data-weg="neu"]' }], where: 'Trips › at the top, the left button.' } },
    { text: '«Suggestions» shows tours for you: the weather, your form and your free time decide, and «Plan» makes a trip from one', go: { href: '#/trips', steps: [{ sel: '[data-zwei-wege] [data-weg="vorschlaege"]' }], where: 'Trips › at the top, the right button.' } },
  ],
  small: [
    { box: 'new', text: 'The button «New trip» in the head of «Planned» is gone; the big button does the same' },
    { box: 'new', text: 'On a page without trips the empty card also names «Or see suggestions»' },
  ],
  ohneBild: 'The two buttons stand on the page Trips, which the picture tool shows only with its fictional trips; the pictures for Noah come with the pull request.',
  test: [
    'Open Trips: two big buttons, «New trip» and «Suggestions», stand right under the title.',
    'Tap «New trip»: the window «New trip» opens. Close it and tap «Suggestions»: the tour suggestions open.',
    'Look at «Planned»: its head shows «Upload ride» but no second «New trip».',
  ],
  since: [],
  de: {
    'Trips start with two big ways': 'Touren beginnt mit zwei grossen Wegen',
    'At the top of Trips two big buttons show the two ways into a tour: «New trip» and «Suggestions».': 'Oben in Touren zeigen zwei grosse Knöpfe die zwei Wege zu einer Tour: «Neue Tour» und «Vorschläge».',
    '«New trip» is for the day you already know where to go; it opens the same window as before': '«Neue Tour» ist für den Tag, an dem du schon weisst, wohin du fährst; sie öffnet dasselbe Fenster wie bisher',
    'Trips › at the top, the left button.': 'Touren › oben, der linke Knopf.',
    '«Suggestions» shows tours for you: the weather, your form and your free time decide, and «Plan» makes a trip from one': '«Vorschläge» zeigt dir Touren: Wetter, deine Form und deine freie Zeit entscheiden, und «Planen» macht aus einer eine Tour',
    'Trips › at the top, the right button.': 'Touren › oben, der rechte Knopf.',
    'The button «New trip» in the head of «Planned» is gone; the big button does the same': 'Der Knopf «Neue Tour» im Kopf von «Geplant» ist weg; der grosse Knopf tut dasselbe',
    'On a page without trips the empty card also names «Or see suggestions»': 'Auf einer Seite ohne Touren nennt auch die leere Karte «Oder Vorschläge ansehen»',
    'Open Trips: two big buttons, «New trip» and «Suggestions», stand right under the title.': 'Öffne Touren: Zwei grosse Knöpfe, «Neue Tour» und «Vorschläge», stehen gleich unter dem Titel.',
    'Tap «New trip»: the window «New trip» opens. Close it and tap «Suggestions»: the tour suggestions open.': 'Tippe auf «Neue Tour»: Das Fenster «Neue Tour» öffnet sich. Schliesse es und tippe auf «Vorschläge»: Die Tourenvorschläge öffnen sich.',
    'Look at «Planned»: its head shows «Upload ride» but no second «New trip».': 'Sieh dir «Geplant» an: Im Kopf steht «Fahrt hochladen», aber kein zweites «Neue Tour».',
  },
};
