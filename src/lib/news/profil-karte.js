// «Höhenprofil und Karte gemeinsam bewegen» (Noah 20.12.2026): die Maus oder der Finger im Höhenprofil bewegt den Punkt auf der Karte mit, überall.
export default {
  title: 'Elevation profile and map move together',
  lead: 'Move the mouse or your finger along the elevation profile: a dot on the map runs along to the same place of the route.',
  points: [
    { text: 'When planning a tour: the dot runs along on the map of «Route», and a zoomed stretch of the profile shows on the map in strong colour', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route.' } },
    { text: 'The same on the review of a trip, on the live map (a dot where you point in the profile, your own place stays blue) and when you take a tour from komoot', go: { href: '#/debrief', where: 'Tours › Rides › a saved trip › The trip.' } },
  ],
  test: ['Open a tour with a GPX route, Plan › Route: move the mouse over the elevation profile (on the phone tap it); the dot on the map above moves to the same place.', 'Tap «+» over the profile: the stretch you see is darker on the map; «Whole route» makes the map plain again.'],
  since: [],
  de: {
    'Elevation profile and map move together': 'Höhenprofil und Karte bewegen sich gemeinsam',
    'Move the mouse or your finger along the elevation profile: a dot on the map runs along to the same place of the route.': 'Fährst du mit der Maus oder dem Finger über das Höhenprofil, läuft auf der Karte ein Punkt an die gleiche Stelle der Strecke mit.',
    'When planning a tour: the dot runs along on the map of «Route», and a zoomed stretch of the profile shows on the map in strong colour': 'Beim Planen einer Tour läuft der Punkt auf der Karte von «Strecke» mit, und ein gezoomtes Stück des Profils ist auf der Karte kräftig gefärbt.',
    'Tours › a tour › Plan › Route.': 'Touren › eine Tour › Planen › Strecke.',
    'The same on the review of a trip, on the live map (a dot where you point in the profile, your own place stays blue) and when you take a tour from komoot': 'Genauso im Rückblick einer Tour, auf der Live-Karte (ein Punkt, wo du im Profil hinzeigst; dein eigener Ort bleibt blau) und wenn du eine Tour aus komoot übernimmst.',
    'Tours › Rides › a saved trip › The trip.': 'Touren › Fahrten › eine gespeicherte Tour › Die Tour.',
    'Open a tour with a GPX route, Plan › Route: move the mouse over the elevation profile (on the phone tap it); the dot on the map above moves to the same place.': 'Öffne eine Tour mit GPX-Route, Planen › Strecke: Fahre mit der Maus über das Höhenprofil (am Handy antippen). Der Punkt auf der Karte darüber geht an die gleiche Stelle.',
    'Tap «+» over the profile: the stretch you see is darker on the map; «Whole route» makes the map plain again.': 'Tippe über dem Profil auf «+»: Das Stück, das du siehst, ist auf der Karte kräftiger. «Ganze Strecke» macht die Karte wieder normal.',
  },
};
