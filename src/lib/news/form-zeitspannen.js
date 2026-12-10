// «Andere Zeitspannen ausprobieren» (Noah 09.12.2026 «weiter mit modell», Lernprojekt Form): 42 und 7 Tage selbst ändern, nur zum Ansehen
export default {
  title: 'Try other time spans for your form',
  lead: 'Change the days for fitness and fatigue and see what your form would say. The app keeps counting as before.',
  points: [
    { text: 'In «Calculate it yourself» you can now change the 42 and 7 days and see the last 7 days with the form of the app next to your own', go: { href: '#/flow/form', where: 'Shows at the bottom of the page, inside the closed line «How the app counts», under «Calculate it yourself», once your activities from Strava are in.', steps: [{ sel: '[data-form-how] summary' }, { sel: '[data-nr-spans]' }] } },
  ],
  small: [{ box: 'new', text: 'Nothing is saved: your days are only for looking, and the form on all other pages stays the same' }],
  test: [
    'Open Analysis › Body › Form and recovery, scroll to the bottom and tap «How the app counts».',
    'Under «Try other time spans» set fatigue to 3 days: the column «Form, your days» differs from «Form, app», and one sentence tells you the form of the chosen day with your numbers.',
    'Tap «Back to 42 and 7»: both columns are the same again.',
  ],
  since: [],
  de: {
    'Shows at the bottom of the page, inside the closed line «How the app counts», under «Calculate it yourself», once your activities from Strava are in.': 'Steht unten auf der Seite, in der geschlossenen Zeile «So rechnet die App», unter «Selber nachrechnen», sobald deine Aktivitäten von Strava da sind.',
    'Try other time spans for your form': 'Andere Zeitspannen für deine Form ausprobieren',
    'Change the days for fitness and fatigue and see what your form would say. The app keeps counting as before.': 'Ändere die Tage für Fitness und Müdigkeit und sieh, was deine Form dann sagen würde. Die App rechnet weiter wie bisher.',
    'In «Calculate it yourself» you can now change the 42 and 7 days and see the last 7 days with the form of the app next to your own': 'In «Selber nachrechnen» kannst du jetzt die 42 und 7 Tage ändern und siehst die letzten 7 Tage mit der Form der App neben deiner eigenen',
    'Nothing is saved: your days are only for looking, and the form on all other pages stays the same': 'Nichts wird gespeichert: Deine Tage sind nur zum Ansehen, und die Form auf allen anderen Seiten bleibt gleich',
    'Open Analysis › Body › Form and recovery, scroll to the bottom and tap «How the app counts».': 'Öffne Auswerten › Körper › Form und Erholung, scrolle ganz nach unten und tippe auf «So rechnet die App».',
    'Under «Try other time spans» set fatigue to 3 days: the column «Form, your days» differs from «Form, app», and one sentence tells you the form of the chosen day with your numbers.': 'Stelle unter «Andere Zeitspannen ausprobieren» die Müdigkeit auf 3 Tage: Die Spalte «Form, deine Tage» weicht von «Form, App» ab, und ein Satz nennt die Form des gewählten Tages mit deinen Zahlen.',
    'Tap «Back to 42 and 7»: both columns are the same again.': 'Tippe auf «Zurück auf 42 und 7»: Beide Spalten sind wieder gleich.',
  },
};
