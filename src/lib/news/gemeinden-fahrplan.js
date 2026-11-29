// «Gemeinden abhaken» Paket 4 (Noah 27.11.2026 «4a»): der echte Fahrplan auf Tipp bei den Touren für neue Gemeinden
export default {
  title: 'The timetable on a tour',
  lead: 'On New municipalities a tap shows the real next trains to the start of a tour.',
  points: [
    { text: 'Trips › Dreams › New municipalities: «Show the timetable» on a tour shows the next trains from your home station to the start, and for a tour that ends elsewhere the trains back', go: { href: '#/trips/gemeinden', steps: [{ sel: '[data-ng-list]' }] } },
    { text: 'The estimate of the journey stays in the list; the timetable is asked only on your tap', go: { href: '#/trips/gemeinden', steps: [{ sel: '[data-ng-list]' }] } },
  ],
  small: [{ box: 'new', text: 'Station to station; the ride from the station to the start comes on top' }],
  test: ['Open Trips › Dreams › New municipalities and tap «Show the timetable» on the first tour: the next trains there appear with time, duration and changes.', 'On a tour with start and end in different places the trains back are listed too.'],
  de: {
    'The timetable on a tour': 'Der Fahrplan bei einer Tour',
    'On New municipalities a tap shows the real next trains to the start of a tour.': 'Auf Neue Gemeinden zeigt ein Tipp die echten nächsten Züge zum Start einer Tour.',
    'Trips › Dreams › New municipalities: «Show the timetable» on a tour shows the next trains from your home station to the start, and for a tour that ends elsewhere the trains back': 'Touren › Träume › Neue Gemeinden: «Fahrplan zeigen» bei einer Tour zeigt die nächsten Züge von deinem Heimbahnhof zum Start, und bei einer Tour, die woanders endet, die Züge zurück',
    'The estimate of the journey stays in the list; the timetable is asked only on your tap': 'Die Schätzung der Anreise bleibt in der Liste; der Fahrplan wird nur auf deinen Tipp gefragt',
    'Station to station; the ride from the station to the start comes on top': 'Von Bahnhof zu Bahnhof; dazu kommt die Fahrt vom Bahnhof zum Start',
    'Open Trips › Dreams › New municipalities and tap «Show the timetable» on the first tour: the next trains there appear with time, duration and changes.': 'Touren › Träume › Neue Gemeinden öffnen und bei der ersten Tour «Fahrplan zeigen» antippen: die nächsten Züge erscheinen mit Zeit, Dauer und Umsteigen.',
    'On a tour with start and end in different places the trains back are listed too.': 'Bei einer Tour mit Start und Ziel an verschiedenen Orten stehen auch die Züge zurück.',
  },
};
