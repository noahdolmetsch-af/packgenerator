// «Hören spielt in der App» (Noah 19.12.2026 «Podcasts direkt in der App abspielen. Podcast Vorschläge als Favoriten markieren können», «Der Podcast-Player soll super cool sein, viele Funktionen haben und Podcasts im Hintergrund abspielen können»)
export default {
  title: 'Podcasts play in the app',
  lead: 'Episodes in Listen now play right in the app, also in the background, and you can make shows your favourites.',
  points: [
    { text: 'Tap «Play» at an episode: the player stands on top with a bar, 15 seconds back, 30 seconds on, speed and a sleep timer; it remembers where you stopped', go: { href: '#/hoeren', where: 'Me › Listen: «Play» at any episode.' } },
    { text: 'It goes on while you use other pages or lock the screen; a small pill shows what plays, and the lock screen has the controls', go: { href: '#/', where: 'On any page but Listen, while an episode plays: the pill with Pause.' } },
    { text: 'The star at an episode makes its show a favourite; the newest episodes of your favourites stand together', go: { href: '#/hoeren', where: 'Me › Listen: the star next to «Play»; the block «Favourite shows» appears.' } },
  ],
  small: [{ box: 'new', text: 'A finished episode counts as heard; the next saved one starts by itself' }],
  test: [
    'Open Me › Listen and tap «Play» at an episode: the player appears on top and the time runs.',
    'Tap «30 seconds on», then the speed button; then open another page: the small pill shows the episode with Pause.',
    'Choose «End of the episode» in the sleep timer, then tap the star at an episode: the block «Favourite shows» shows its newest episodes.',
  ],
  since: [],
  de: {
    'Podcasts play in the app': 'Podcasts spielen in der App',
    'Episodes in Listen now play right in the app, also in the background, and you can make shows your favourites.': 'Folgen in Hören spielen jetzt direkt in der App, auch im Hintergrund, und du kannst Sendungen zu Favoriten machen.',
    'Tap «Play» at an episode: the player stands on top with a bar, 15 seconds back, 30 seconds on, speed and a sleep timer; it remembers where you stopped': 'Tippe bei einer Folge auf «Abspielen»: Oben steht der Player mit Leiste, 15 Sekunden zurück, 30 Sekunden vor, Tempo und Schlaf-Timer; er merkt sich, wo du aufgehört hast',
    'Me › Listen: «Play» at any episode.': 'Ich › Hören: «Abspielen» bei einer beliebigen Folge.',
    'It goes on while you use other pages or lock the screen; a small pill shows what plays, and the lock screen has the controls': 'Sie läuft weiter, während du andere Seiten benutzt oder den Bildschirm sperrst; eine kleine Leiste zeigt, was läuft, und der Sperrbildschirm hat die Knöpfe',
    'On any page but Listen, while an episode plays: the pill with Pause.': 'Auf jeder Seite ausser Hören, solange eine Folge läuft: die kleine Leiste mit Pause.',
    'The star at an episode makes its show a favourite; the newest episodes of your favourites stand together': 'Der Stern bei einer Folge macht ihre Sendung zum Favoriten; die neuesten Folgen deiner Favoriten stehen zusammen',
    'Me › Listen: the star next to «Play»; the block «Favourite shows» appears.': 'Ich › Hören: der Stern neben «Abspielen»; der Block «Favoriten-Sendungen» erscheint.',
    'A finished episode counts as heard; the next saved one starts by itself': 'Eine zu Ende gehörte Folge zählt als gehört; die nächste gemerkte startet von selbst',
    'Open Me › Listen and tap «Play» at an episode: the player appears on top and the time runs.': 'Öffne Ich › Hören und tippe bei einer Folge auf «Abspielen»: Oben erscheint der Player, und die Zeit läuft.',
    'Tap «30 seconds on», then the speed button; then open another page: the small pill shows the episode with Pause.': 'Tippe auf «30 Sekunden vor», dann auf den Tempo-Knopf; öffne dann eine andere Seite: Die kleine Leiste zeigt die Folge mit Pause.',
    'Choose «End of the episode» in the sleep timer, then tap the star at an episode: the block «Favourite shows» shows its newest episodes.': 'Wähle beim Schlaf-Timer «Ende der Folge» und tippe dann bei einer Folge auf den Stern: Der Block «Favoriten-Sendungen» zeigt ihre neuesten Folgen.',
  },
};
