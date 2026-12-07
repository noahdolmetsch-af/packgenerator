// «Tempo: Grösse» (Noah 05.12.2026 «1a 2a 3a 4a 5a», 06.12.2026 «a»; Thread «App doppelt so schnell machen»)
export default {
  title: 'The app loads less before the first screen',
  lead: 'The app used to load all its German texts and many small files before it showed Heute. Now it loads only the texts and parts Heute needs, the rest follows quietly in the background.',
  points: [
    { text: 'Heute appears about twice as fast after a fresh start', go: { href: '#/' } },
    { text: 'The app loads about a third less before the first screen', go: { href: '#/' } },
  ],
  small: [
    { box: 'faster', text: 'The first screen needs 68 files instead of 553' },
    { box: 'faster', text: 'The German texts of other pages load while you look at Heute' },
  ],
  test: [
    'Close the app completely and open it again: Heute appears, all texts are German and nothing is missing.',
    'Open a few other pages (Trips, Review, Weather, Ich): the texts are German, no English words in between.',
    'Open the app in airplane mode after one normal start: it still works and the texts are all there.',
  ],
  since: [],
  de: {
    'The app loads less before the first screen': 'Die App lädt weniger, bevor das erste Bild kommt',
    'The app used to load all its German texts and many small files before it showed Heute. Now it loads only the texts and parts Heute needs, the rest follows quietly in the background.': 'Die App lud bisher alle deutschen Texte und viele kleine Dateien, bevor sie Heute zeigte. Jetzt lädt sie nur die Texte und Teile, die Heute braucht, der Rest kommt leise im Hintergrund nach.',
    'Heute appears about twice as fast after a fresh start': 'Heute erscheint nach einem frischen Start etwa doppelt so schnell',
    'The app loads about a third less before the first screen': 'Die App lädt vor dem ersten Bild rund ein Drittel weniger',
    'The first screen needs 68 files instead of 553': 'Das erste Bild braucht 68 Dateien statt 553',
    'The German texts of other pages load while you look at Heute': 'Die deutschen Texte der anderen Seiten laden, während du Heute anschaust',
    'Close the app completely and open it again: Heute appears, all texts are German and nothing is missing.': 'Schliesse die App ganz und öffne sie neu: Heute erscheint, alle Texte sind deutsch und nichts fehlt.',
    'Open a few other pages (Trips, Review, Weather, Ich): the texts are German, no English words in between.': 'Öffne ein paar andere Seiten (Touren, Rückblick, Wetter, Ich): die Texte sind deutsch, keine englischen Wörter dazwischen.',
    'Open the app in airplane mode after one normal start: it still works and the texts are all there.': 'Öffne die App nach einem normalen Start im Flugmodus: sie funktioniert weiter und alle Texte sind da.',
  },
};
