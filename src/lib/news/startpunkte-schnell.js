// «Startpunkte schnell setzen» und «Jetzt fällig» zuerst (Noah 01.12.2026 «1b 2a»): the care page of a bike puts what is due first, and parts without a start point get one tap each
export default {
  title: 'Start points in a few taps',
  lead: 'On a bike’s care page what is due comes first, and parts without a start point can be set with one tap each.',
  points: [
    { text: 'On a bike’s care page «Due now» stands first, then «At a glance»', go: { href: '#/bikes?tab=care', where: 'Open a bike under Bikes › Care.' } },
    { text: 'The line «n parts without a start point · Go through quickly» opens one part after the other: «New, with the bike», «About a year ago» or «Don’t know»', go: { href: '#/bikes?tab=care', where: 'Shows in the parts card of a bike with two or more parts without a start point.' } },
  ],
  small: [{ box: 'new', text: 'The window has «Undo» for the last answer; «Don’t know» stores nothing', go: { href: '#/bikes?tab=care', where: 'Shows in the window «Set start points quickly».' } }],
  test: [
    'Under Bikes › Care open a bike with parts that say «without start point» and tap «Go through quickly».',
    'Tap «New, with the bike» for the first part, then «Undo»: the part says «without start point» again.',
  ],
  since: [],
  de: {
    'Start points in a few taps': 'Startpunkte in wenigen Tipps',
    'On a bike’s care page what is due comes first, and parts without a start point can be set with one tap each.': 'Auf der Pflege-Seite eines Velos steht zuerst, was fällig ist, und Teile ohne Startpunkt lassen sich mit einem Tipp pro Teil setzen.',
    'On a bike’s care page «Due now» stands first, then «At a glance»': 'Auf der Pflege-Seite eines Velos steht «Jetzt fällig» zuerst, dann «Auf einen Blick»',
    'Open a bike under Bikes › Care.': 'Unter Velos › Pflege ein Velo öffnen.',
    'The line «n parts without a start point · Go through quickly» opens one part after the other: «New, with the bike», «About a year ago» or «Don’t know»': 'Die Zeile «n Teile ohne Startpunkt · Schnell durchgehen» fragt Teil für Teil: «Neu, mit dem Velo», «Vor etwa einem Jahr» oder «Weiss ich nicht»',
    'Shows in the parts card of a bike with two or more parts without a start point.': 'Zeigt sich in der Teile-Karte eines Velos mit zwei oder mehr Teilen ohne Startpunkt.',
    'The window has «Undo» for the last answer; «Don’t know» stores nothing': 'Das Fenster hat «Rückgängig» für die letzte Antwort; «Weiss ich nicht» speichert nichts',
    'Shows in the window «Set start points quickly».': 'Zeigt sich im Fenster «Startpunkte schnell setzen».',
    'Under Bikes › Care open a bike with parts that say «without start point» and tap «Go through quickly».': 'Unter Velos › Pflege ein Velo mit Teilen «ohne Startpunkt» öffnen und «Schnell durchgehen» tippen.',
    'Tap «New, with the bike» for the first part, then «Undo»: the part says «without start point» again.': 'Beim ersten Teil «Neu, mit dem Velo» tippen, dann «Rückgängig»: das Teil sagt wieder «ohne Startpunkt».',
  },
};
