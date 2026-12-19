// «Zurück landet an derselben Stelle, Updates laden nichts mehr unter dir» (Noah 30.11.2026: «die app lädt für den nutzer sichtbar immer wieder neu, und beim navigieren zurück und nach vorne springt die seite nicht genau an die gleiche stelle wie vorher»; Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»)
export default {
  title: 'Back lands where you were',
  lead: 'After «Back» a page is at the place you left, also on Today, which builds up block by block. A new version no longer loads the app after a quick look at another app.',
  points: [
    { text: 'On Today scroll down, open a page, go back: the same block is in view again, not one further down', go: { href: '#/' } },
    { text: 'A new version only switches on after the app was out of sight for two minutes, and never under a window you can see', go: { href: '#/' } },
  ],
  test: ['On Today scroll down to the middle, tap a link, then go back: the same block is in the middle of the screen, and it stays there.', 'Switch to another app for half a minute and come back: the app is as you left it, not loaded anew.'],
  de: {
    'Back lands where you were': 'Zurück landet an derselben Stelle',
    'After «Back» a page is at the place you left, also on Today, which builds up block by block. A new version no longer loads the app after a quick look at another app.':
      'Nach «Zurück» steht eine Seite an der Stelle, die du verlassen hast, auch auf Heute, das sich Block für Block aufbaut. Eine neue Version lädt die App nach einem kurzen Blick in eine andere App nicht mehr neu.',
    'On Today scroll down, open a page, go back: the same block is in view again, not one further down': 'Auf Heute nach unten scrollen, eine Seite öffnen, zurückgehen: derselbe Block ist wieder im Bild, nicht einer weiter unten',
    'A new version only switches on after the app was out of sight for two minutes, and never under a window you can see': 'Eine neue Version schaltet sich erst ein, wenn die App zwei Minuten aus dem Blick war, und nie unter einem Fenster, das du siehst',
    'On Today scroll down to the middle, tap a link, then go back: the same block is in the middle of the screen, and it stays there.': 'Scrolle auf Heute bis zur Mitte, tippe einen Link an und gehe dann zurück: derselbe Block steht in der Mitte des Bildschirms und bleibt dort.',
    'Switch to another app for half a minute and come back: the app is as you left it, not loaded anew.': 'Wechsle eine halbe Minute in eine andere App und komm zurück: die App ist so, wie du sie verlassen hast, nicht neu geladen.',
  },
};
