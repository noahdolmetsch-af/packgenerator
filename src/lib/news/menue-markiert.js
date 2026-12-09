// «Menü-Symbol markiert die Seite» (Noah «2a» 09.12.2026, Navigations-Test): am Handy leuchtet der Menü-Knopf bei Seiten, die nur das Menü-Blatt kennt
export default {
  title: 'The menu button shows where you are',
  lead: 'On a phone the menu button lights up when the open page can only be reached through the menu.',
  points: [
    { text: 'On the phone the menu button next to «PG» now has a ring on Weather, Favourites, Kursblick, Listen and Help, like the bar marks the place you are in', go: { href: '#/wetter', where: 'Weather.' } },
  ],
  small: [],
  test: [
    'Open the app on the phone and tap the menu button, then «Weather»: the button next to «PG» has a ring.',
    'Open «Today» or «Plan» from the bar: the ring is gone.',
  ],
  ohneBild: 'The pictures of the pull request (phone) show the top bar with and without the ring.',
  since: [],
  de: {
    'The menu button shows where you are': 'Das Menü-Symbol zeigt, wo du bist',
    'On a phone the menu button lights up when the open page can only be reached through the menu.': 'Am Handy leuchtet das Menü-Symbol, wenn die offene Seite nur über das Menü erreichbar ist.',
    'On the phone the menu button next to «PG» now has a ring on Weather, Favourites, Kursblick, Listen and Help, like the bar marks the place you are in': 'Am Handy hat das Menü-Symbol neben «PG» jetzt einen Ring bei Wetter, Favoriten, Kursblick, Hören und Hilfe, so wie die Leiste den Ort markiert, in dem du bist',
    'Weather.': 'Wetter.',
    'Open the app on the phone and tap the menu button, then «Weather»: the button next to «PG» has a ring.': 'Öffne die App am Handy, tippe auf das Menü-Symbol und dann auf «Wetter»: Das Symbol neben «PG» hat einen Ring.',
    'Open «Today» or «Plan» from the bar: the ring is gone.': 'Öffne «Heute» oder «Woche» in der Leiste: Der Ring ist weg.',
    'The pictures of the pull request (phone) show the top bar with and without the ring.': 'Die Bilder des Pull Requests (Handy) zeigen die obere Leiste mit und ohne Ring.',
  },
};
