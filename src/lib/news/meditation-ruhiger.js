// «Meditation-Seite ruhiger» (Impeccable-Test Meditation 29.12.2026, Noah «alle befunde bauen»): the look back comes up, the extras are one card
export default {
  title: 'Meditation: calmer and shorter',
  lead: 'On a phone your streak and minutes now stand right under the timer. Playlist, BewusstseinsSchule and own audios are one card.',
  points: [
    { text: 'The look back (streak, minutes, last sessions) stands under the timer, no longer after three cards', go: { href: '#/flow/act/meditation', steps: [{ sel: '#m-review' }] } },
    { text: 'One card «Sound and audio» with playlist, BewusstseinsSchule and own audios', go: { href: '#/flow/act/meditation', steps: [{ sel: '[data-klang-card]' }] } },
    { text: '«Start the challenge» stands under the look back, not between the durations and the clock', go: { href: '#/flow/act/meditation', steps: [{ sel: '[data-med-challenge]' }] } },
  ],
  small: [
    { box: 'new', text: 'The clock preview is smaller on a phone, and «No end» shows 0:00 and «Runs until you end it»', go: { href: '#/flow/act/meditation' } },
    { box: 'new', text: '«Sounds · Change» opens the form at «Sounds in between»', go: { href: '#/flow/act/meditation', steps: [{ sel: '[data-opt="sounds"]' }] } },
    { box: 'new', text: 'Playlist and own audio: rename and delete are in the menu «…»; only the timer button is filled', go: { href: '#/flow/act/meditation' } },
  ],
  test: [
    'Open Alltag › Meditation on a phone: under the timer comes the look back, then the challenge, the next star, «Sound and audio», Yoga and More.',
    'On the computer the timer, Yoga and More stand left, the look back and «Sound and audio» right.',
    'Tap «Change» at «Sounds»: the form opens at «Sounds in between».',
  ],
  ohneBild: 'The change is the order of the whole page; the pictures before and after are in the pull request.',
  since: [],
  de: {
    'Meditation: calmer and shorter': 'Meditation: ruhiger und kürzer',
    'On a phone your streak and minutes now stand right under the timer. Playlist, BewusstseinsSchule and own audios are one card.': 'Am Handy stehen deine Serie und deine Minuten jetzt gleich unter dem Timer. Playlist, BewusstseinsSchule und eigene Audios sind eine Karte.',
    'The look back (streak, minutes, last sessions) stands under the timer, no longer after three cards': 'Der Rückblick (Serie, Minuten, letzte Sitzungen) steht unter dem Timer, nicht mehr nach drei Karten',
    'One card «Sound and audio» with playlist, BewusstseinsSchule and own audios': 'Eine Karte «Klang und Audio» mit Playlist, BewusstseinsSchule und eigenen Audios',
    'The six durations are one row, «own» sits next to «Duration»': 'Die sechs Dauern stehen in einer Reihe, «eigene» steht neben «Dauer»',
    '«Start the challenge» stands under the look back, not between the durations and the clock': '«Challenge starten» steht unter dem Rückblick, nicht zwischen den Dauern und der Uhr',
    'The row «On this page» is gone from Meditation': 'Die Zeile «Auf dieser Seite» ist bei Meditation weg',
    'The clock preview is smaller on a phone, and «No end» shows 0:00 and «Runs until you end it»': 'Die Uhr-Vorschau ist am Handy kleiner, und «Ohne Ende» zeigt 0:00 und «Läuft, bis du beendest»',
    '«Sounds · Change» opens the form at «Sounds in between»': '«Klänge · Ändern» öffnet das Formular bei «Klänge dazwischen»',
    'Playlist and own audio: rename and delete are in the menu «…»; only the timer button is filled': 'Playlist und eigenes Audio: Umbenennen und Löschen stehen im Menü «…»; nur der Timer-Knopf ist gefüllt',
    'Under the last sessions: «+ 1 more session in the last 7 days»': 'Unter den letzten Sitzungen: «+ 1 weitere Sitzung in den letzten 7 Tagen»',
    '«+ Audio» stays on one line, «Next star» is as wide as the other cards, Yoga is one calm row': '«+ Audio» bleibt in einer Zeile, «Nächster Stern» ist so breit wie die anderen Karten, Yoga ist eine ruhige Zeile',
    'Open Alltag › Meditation on a phone: under the timer comes the look back, then the challenge, the next star, «Sound and audio», Yoga and More.': 'Öffne Alltag › Meditation am Handy: Unter dem Timer kommt der Rückblick, dann die Challenge, der nächste Stern, «Klang und Audio», Yoga und Mehr.',
    'On the computer the timer, Yoga and More stand left, the look back and «Sound and audio» right.': 'Am Computer stehen Timer, Yoga und Mehr links, Rückblick und «Klang und Audio» rechts.',
    'Tap «Change» at «Sounds»: the form opens at «Sounds in between».': 'Tippe bei «Klänge» auf «Ändern»: Das Formular öffnet sich bei «Klänge dazwischen».',
  },
};
