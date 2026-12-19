// «Zurück auf Heute landet auch von der Symbol-Start aus an derselben Stelle» (Noah 30.11.2026: «beim navigieren zurück und nach vorne springt die seite nicht genau an die gleiche stelle wie vorher»; Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»)
export default {
  title: 'Back to Today keeps your place',
  lead: 'When you open the app from its icon, «Back» to Today now also lands where you left it, not at the top.',
  points: [{ text: 'Open the app from the icon, scroll down on Today, open a page, go back: Today is at the same place again', go: { href: '#/' } }],
  test: ['Open the app from its icon, scroll down on Today to the middle, tap a link, then go back: the same block is in the middle of the screen.', 'Do the same after opening a page through a link: still the same place.'],
  de: {
    'Back to Today keeps your place': 'Zurück zu Heute bleibt an deiner Stelle',
    'When you open the app from its icon, «Back» to Today now also lands where you left it, not at the top.': 'Wenn du die App über ihr Symbol öffnest, landet «Zurück» zu Heute jetzt auch an der Stelle, die du verlassen hast, nicht oben.',
    'Open the app from the icon, scroll down on Today, open a page, go back: Today is at the same place again': 'App über das Symbol öffnen, auf Heute nach unten scrollen, eine Seite öffnen, zurückgehen: Heute steht wieder an derselben Stelle',
    'Open the app from its icon, scroll down on Today to the middle, tap a link, then go back: the same block is in the middle of the screen.': 'Öffne die App über ihr Symbol, scrolle auf Heute bis zur Mitte, tippe einen Link an und gehe dann zurück: derselbe Block steht in der Mitte des Bildschirms.',
    'Do the same after opening a page through a link: still the same place.': 'Mach dasselbe, nachdem du eine Seite über einen Link geöffnet hast: es bleibt dieselbe Stelle.',
  },
};
