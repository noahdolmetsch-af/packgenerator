// «Tourvorschlag: Original, Passt zu mir, Einkehr» (Noah 06.12.2026): the page of one suggested tour gets the link to the original route, a check against your own rides and the places for a stop.
export default {
  title: 'Tour suggestion: original, fit and a stop on the way',
  lead: 'A suggested tour now links to its original route, says whether it fits your rides and shows where you can stop for a bite.',
  points: [
    { text: '«View original» opens the route at its source (SchweizMobil or OpenStreetMap), also in the line under the map', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › View original.' } },
    { text: '«Does the tour fit me?» sets the tour next to your longest ride of the last 90 days, your pace and your form', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › Does the tour fit me?' } },
    { text: '«A stop on the way» lists restaurants and huts along the tour with the SAC huts of the app, says which are open when you get there, and offers a short variant that turns round at a stop', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › A stop on the way.' } },
  ],
  small: [],
  test: ['Open Touren › Dreams › Tour suggestions and tap a tour: under the map «View original» opens the route of the source in a new tab.', 'On the tour page «Does the tour fit me?» shows your longest ride and the time at your pace; «A stop on the way» lists places with km, hours and phone, and squares on the map.', 'Under «Two ways to ride it» tap «Save GPX with the stops» on the short variant: a file with the stops as waypoints is saved.'],
  since: [],
  de: {
    'Tour suggestion: original, fit and a stop on the way': 'Tourvorschlag: Original, Passt zu mir und Einkehr',
    'A suggested tour now links to its original route, says whether it fits your rides and shows where you can stop for a bite.': 'Ein Tourvorschlag führt jetzt zur Originalroute, sagt, ob er zu deinen Fahrten passt, und zeigt, wo du einkehren kannst.',
    '«View original» opens the route at its source (SchweizMobil or OpenStreetMap), also in the line under the map': '«Original ansehen» öffnet die Route bei der Quelle (SchweizMobil oder OpenStreetMap), auch in der Zeile unter der Karte',
    'Tour suggestions › a tour › View original.': 'Tourenvorschläge › eine Tour › Original ansehen.',
    '«Does the tour fit me?» sets the tour next to your longest ride of the last 90 days, your pace and your form': '«Passt die Tour zu mir?» stellt die Tour neben deine längste Fahrt der letzten 90 Tage, dein Tempo und deine Form',
    'Tour suggestions › a tour › Does the tour fit me?': 'Tourenvorschläge › eine Tour › Passt die Tour zu mir?',
    '«A stop on the way» lists restaurants and huts along the tour with the SAC huts of the app, says which are open when you get there, and offers a short variant that turns round at a stop': '«Eine Einkehr unterwegs» listet Restaurants und Hütten entlang der Tour samt den SAC-Hütten der App, sagt, welche offen sind, wenn du dort bist, und bietet eine kurze Variante, die bei einer Einkehr umkehrt',
    'Tour suggestions › a tour › A stop on the way.': 'Tourenvorschläge › eine Tour › Eine Einkehr unterwegs.',
    'Open Touren › Dreams › Tour suggestions and tap a tour: under the map «View original» opens the route of the source in a new tab.': 'Öffne Touren › Träume › Tourenvorschläge und tippe eine Tour: Unter der Karte öffnet «Original ansehen» die Route der Quelle in einem neuen Tab.',
    'On the tour page «Does the tour fit me?» shows your longest ride and the time at your pace; «A stop on the way» lists places with km, hours and phone, and squares on the map.': 'Auf der Tourseite zeigt «Passt die Tour zu mir?» deine längste Fahrt und die Zeit in deinem Tempo; «Eine Einkehr unterwegs» listet Orte mit km, Zeiten und Telefon, auf der Karte stehen Quadrate.',
    'Under «Two ways to ride it» tap «Save GPX with the stops» on the short variant: a file with the stops as waypoints is saved.': 'Tippe unter «Zwei Arten, sie zu fahren» bei der kurzen Variante «GPX mit den Einkehr-Orten speichern»: Eine Datei mit den Orten als Wegpunkten wird gespeichert.',
  },
};
