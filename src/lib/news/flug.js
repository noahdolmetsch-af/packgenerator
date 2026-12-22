// «Flug über die Tour» (Noah 21.12.2026 «1b 2a 3c 4a»): the camera flies along the line of a tour over the real terrain, planned or done, ski or any other.
export default {
  title: 'Fly over your route',
  lead: 'A 3D flight along the line of a tour shows you what the route looks like.',
  points: [
    { text: 'On the page of a ski route and in «Plan the tour» a button «Fly over the route» opens the flight: up along the line, then back down, over the real terrain', go: { href: '#/trips/vorschlaege/ski', where: 'Trips › Tour suggestions › Ski touring › open a route: «The climb» › Fly over the route.' } },
    { text: 'Every tour with a route has the same button: before the tour on the route card, after it in the debrief', go: { href: '#/trips', where: 'Trips › a tour with a route › Route › Fly over the route.' } },
    { text: 'The line is coloured by steepness (a number of a model, with its legend); switch between the map and the aerial photo, set the speed, drag the slider', go: { href: '#/trips', where: 'Trips › a tour with a route › Route › Fly over the route.' } },
  ],
  small: [{ box: 'new', text: 'The flight needs the internet and loads only when you open it' }],
  test: ['Open Trips › Tour suggestions › Ski touring, open a route and tap «Fly over the route» under «The climb»: the camera flies up and then down.', 'Drag the slider to the middle, then tap «Aerial photo»: the picture changes, the camera stays.', 'Open a mountain bike tour with a route: the route card has the same button.'],
  since: ['f.flug'],
  de: {
    'Fly over your route': 'Überfliege deine Route',
    'A 3D flight along the line of a tour shows you what the route looks like.': 'Ein 3D-Flug der Linie einer Tour entlang zeigt dir, wie die Route aussieht.',
    'On the page of a ski route and in «Plan the tour» a button «Fly over the route» opens the flight: up along the line, then back down, over the real terrain': 'Auf der Seite einer Skiroute und in «Tour planen» öffnet der Knopf «Route überfliegen» den Flug: hinauf entlang der Linie, dann wieder hinunter, über dem echten Gelände',
    'Trips › Tour suggestions › Ski touring › open a route: «The climb» › Fly over the route.': 'Touren › Tourenvorschläge › Skitouren › eine Route öffnen: «Der Anstieg» › Route überfliegen.',
    'Every tour with a route has the same button: before the tour on the route card, after it in the debrief': 'Jede Tour mit Route hat denselben Knopf: vor der Tour auf der Routenkarte, danach im Rückblick',
    'Trips › a tour with a route › Route › Fly over the route.': 'Touren › eine Tour mit Route › Route › Route überfliegen.',
    'The line is coloured by steepness (a number of a model, with its legend); switch between the map and the aerial photo, set the speed, drag the slider': 'Die Linie ist nach Steilheit gefärbt (eine Zahl eines Modells, mit Legende); wechsle zwischen Karte und Luftbild, stelle das Tempo ein, ziehe den Schieber',
    'The flight needs the internet and loads only when you open it': 'Der Flug braucht Internet und lädt erst, wenn du ihn öffnest',
    'Open Trips › Tour suggestions › Ski touring, open a route and tap «Fly over the route» under «The climb»: the camera flies up and then down.': 'Öffne Touren › Tourenvorschläge › Skitouren, öffne eine Route und tippe unter «Der Anstieg» «Route überfliegen»: die Kamera fliegt hinauf und dann hinunter.',
    'Drag the slider to the middle, then tap «Aerial photo»: the picture changes, the camera stays.': 'Ziehe den Schieber in die Mitte und tippe «Luftbild»: das Bild wechselt, die Kamera bleibt.',
    'Open a mountain bike tour with a route: the route card has the same button.': 'Öffne eine Mountainbike-Tour mit Route: die Routenkarte hat denselben Knopf.',
  },
};
