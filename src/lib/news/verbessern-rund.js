// «Browser-Rundgang» Punkte 6 und 7 (Noah «ja» 07.12.2026): the button «Improve» on a phone and the lines on Ich
export default {
  title: 'Improve button smaller, Me calmer',
  lead: 'On a phone the button «Improve» is a small round icon at the right edge and no longer covers text. On Me the long note is one short line.',
  points: [{ text: 'On a phone: «Improve» is an icon now', go: { href: '#/me', where: 'On a phone, bottom right on every page.' } }, { text: 'Me: one short line where your notes and appointments went, and «Backup: none yet» only once', go: { href: '#/me', where: 'Me, below the three jump chips.' } }],
  test: ['On a phone open Today and scroll: the round «Improve» icon sits at the right edge above the bottom bar and no longer covers a line of text on the left. A tap still starts the mode.', 'Open Me: the line «Looking for notes, appointments or the diary?» is short and ends with «Map of the app, Toolbox»; «Backup: none yet» stands only in «Waiting for you».'],
  ohneBild: 'The icon sits above whatever text happens to be below it, and the Me lines depend on backup state: no single place lights up; Noah gets before and after pictures in the project chat.',
  de: {
    'Improve button smaller, Me calmer': 'Verbessern-Knopf kleiner, Ich ruhiger',
    'On a phone the button «Improve» is a small round icon at the right edge and no longer covers text. On Me the long note is one short line.': 'Am Handy ist «Verbessern» ein kleines rundes Symbol am rechten Rand und verdeckt keinen Text mehr. Auf Ich ist die lange Notiz eine kurze Zeile.',
    'On a phone: «Improve» is an icon now': 'Am Handy: «Verbessern» ist jetzt ein Symbol',
    'On a phone, bottom right on every page.': 'Am Handy, unten rechts auf jeder Seite.',
    'Me: one short line where your notes and appointments went, and «Backup: none yet» only once': 'Ich: eine kurze Zeile, wohin Notizen und Termine gezogen sind, und «Backup: noch keins» nur einmal',
    'Me, below the three jump chips.': 'Ich, unter den drei Sprungchips.',
    'On a phone open Today and scroll: the round «Improve» icon sits at the right edge above the bottom bar and no longer covers a line of text on the left. A tap still starts the mode.': 'Öffne am Handy Heute und scrolle: Das runde «Verbessern»-Symbol sitzt am rechten Rand über der Leiste unten und verdeckt links keine Textzeile mehr. Ein Tipp startet den Modus weiterhin.',
    'Open Me: the line «Looking for notes, appointments or the diary?» is short and ends with «Map of the app, Toolbox»; «Backup: none yet» stands only in «Waiting for you».': 'Öffne Ich: Die Zeile «Suchst du Notizen, Termine oder das Tagebuch?» ist kurz und endet mit «Karte der App, Werkzeugkasten»; «Backup: noch keins» steht nur in «Wartet auf dich».',
  },
};
