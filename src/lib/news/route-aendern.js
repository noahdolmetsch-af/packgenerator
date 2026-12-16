// Route ändern (Noah «1 2 4 5» 16.12.2026, Ausbau der Routenplanung, Idee 2).
export default {
  title: 'Change a route on the map',
  lead: 'Tap where your route should pass: the app plans the way over that place and keeps the rest.',
  points: [
    { text: 'Under the route of a trip, «Change the route» opens the map: tap a place, the bike router plans the way over it, and you see what it changes in km and climb before you use it', go: { href: '#/pack', where: 'Plan › Route › Change the route.' } },
    { text: 'The way of riding (road, gravel, mountain bike) starts with the one that fits the bike of the trip; stretches you marked as bad are kept out', go: { href: '#/pack', where: 'Plan › Route › Change the route.' } },
  ],
  test: ['Open a trip that has a GPX route (Plan).', 'Under the map tap «Change the route».', 'Tap a place beside the route on the map, then «Plan the way over this place».', 'The window shows the new length and climb; «Use this route» puts it into the trip.', 'On the page of the trip you can undo the change.'],
  since: [],
  de: {
    'Change a route on the map': 'Route auf der Karte ändern',
    'Tap where your route should pass: the app plans the way over that place and keeps the rest.': 'Tippe dorthin, wo deine Route durchführen soll: Die App plant den Weg über diesen Ort und lässt den Rest.',
    'Under the route of a trip, «Change the route» opens the map: tap a place, the bike router plans the way over it, and you see what it changes in km and climb before you use it': 'Unter der Route einer Tour öffnet «Route ändern» die Karte: Tippe einen Ort, der Velo-Router plant den Weg darüber, und du siehst vorher, was es an Kilometern und Höhenmetern ändert.',
    'Plan › Route › Change the route.': 'Planen › Route › Route ändern.',
    'The way of riding (road, gravel, mountain bike) starts with the one that fits the bike of the trip; stretches you marked as bad are kept out': 'Die Fahrart (Strasse, Gravel, Mountainbike) beginnt mit der, die zum Velo der Tour passt; Stücke, die du als schlecht markiert hast, werden gemieden.',
    'Open a trip that has a GPX route (Plan).': 'Öffne eine Tour mit GPX-Route (Planen).',
    'Under the map tap «Change the route».': 'Tippe unter der Karte auf «Route ändern».',
    'Tap a place beside the route on the map, then «Plan the way over this place».': 'Tippe auf der Karte einen Ort neben der Route, dann auf «Weg über diesen Ort planen».',
    'The window shows the new length and climb; «Use this route» puts it into the trip.': 'Das Fenster zeigt die neue Länge und die Höhenmeter; «Diese Route übernehmen» legt sie in die Tour.',
    'On the page of the trip you can undo the change.': 'Auf der Seite der Tour kannst du die Änderung rückgängig machen.',
  },
};
