// Strecken-Karte beim Planen: grössere Karte, vier Zahlen (Noah 24.11.2026 «1-5a», impeccable Touren, Punkt 4b; Thread «Packen nach Taschen am Bike ausbauen»)
export default {
  title: 'Route card: map and four numbers',
  lead: 'The route of a planned tour shows a larger map and four numbers: distance, ascent, climbs and riding time.',
  points: [
    { text: 'On a phone the map is taller; under it stand distance, ascent, climbs and riding time, then the profile', go: { href: '#/trips' } },
    { text: '«How new is this route for me?» is a link line; the sentence about marking stretches sits behind the «?»', go: { href: '#/trips' } },
  ],
  test: ['Open a planned tour with a GPX route: the map is large, under it stand four numbers, then the profile.', 'Tap «?» next to «How new is this route for me?»: the sentence about marking stretches shows.'],
  de: {
    'Route card: map and four numbers': 'Strecken-Karte: Karte und vier Zahlen',
    'The route of a planned tour shows a larger map and four numbers: distance, ascent, climbs and riding time.': 'Die Strecke einer geplanten Tour zeigt eine grössere Karte und vier Zahlen: Distanz, Aufstieg, Anstiege und Fahrzeit.',
    'On a phone the map is taller; under it stand distance, ascent, climbs and riding time, then the profile': 'Am Handy ist die Karte höher; darunter stehen Distanz, Aufstieg, Anstiege und Fahrzeit, dann das Profil',
    '«How new is this route for me?» is a link line; the sentence about marking stretches sits behind the «?»': '«Wie neu ist diese Route für mich?» ist eine Linkzeile; der Satz zum Markieren von Stücken steht hinter dem «?»',
    'Open a planned tour with a GPX route: the map is large, under it stand four numbers, then the profile.': 'Öffne eine geplante Tour mit GPX-Strecke: die Karte ist gross, darunter stehen vier Zahlen, dann das Profil.',
    'Tap «?» next to «How new is this route for me?»: the sentence about marking stretches shows.': 'Tippe auf «?» neben «Wie neu ist diese Route für mich?»: der Satz zum Markieren von Stücken erscheint.',
  },
};
