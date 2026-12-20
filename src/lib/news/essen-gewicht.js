// Essen und Gewicht (Noah 19.12.2026 «1-5a», Frage 4a, Thread «Lücken in meinen Daten erfassen»)
export default {
  title: 'Food and weight',
  lead: 'The app now asks how you ate and whether you ate late, and the page Weight also shows the weights of your watch.',
  points: [
    { text: 'The evening question «How well did you eat?» is on, and a new morning question asks whether you ate late, after 9 pm', go: { href: '#/check/morning' } },
    { text: 'The page Weight also shows the weights of the Fitbit app or scale, marked «Watch»', go: { href: '#/me/weight' } },
    { text: 'New switch «Weigh-in» in «Daily»: on Sunday morning a reminder to step on the scale, only when the week has no weight yet', go: { href: '#/me/push' } },
  ],
  small: [],
  test: [
    'Open Me › Weight: the days on which your watch reported a weight show in the list with «Watch» and in the curve.',
    'Open Me › Reminders on the phone › Daily: switch on «Weigh-in»; it comes on Sunday at 8:00 when the last 7 days have no weight.',
  ],
  since: [],
  de: {
    'Food and weight': 'Essen und Gewicht',
    'The app now asks how you ate and whether you ate late, and the page Weight also shows the weights of your watch.': 'Die App fragt jetzt, wie du gegessen hast und ob spät, und die Seite Gewicht zeigt auch die Gewichte deiner Uhr.',
    'The evening question «How well did you eat?» is on, and a new morning question asks whether you ate late, after 9 pm': 'Die Abendfrage «Wie gut hast du gegessen?» ist eingeschaltet, und eine neue Morgenfrage fragt, ob du spät gegessen hast, nach 21 Uhr',
    'The page Weight also shows the weights of the Fitbit app or scale, marked «Watch»': 'Die Seite Gewicht zeigt auch die Gewichte der Fitbit-App oder -Waage, mit dem Zeichen «Uhr»',
    'New switch «Weigh-in» in «Daily»: on Sunday morning a reminder to step on the scale, only when the week has no weight yet': 'Neuer Schalter «Wiegen» in «Täglich»: am Sonntagmorgen eine Erinnerung an die Waage, nur wenn die Woche noch kein Gewicht hat',
    'Open Me › Weight: the days on which your watch reported a weight show in the list with «Watch» and in the curve.': 'Öffne Ich › Gewicht: Die Tage, an denen deine Uhr ein Gewicht gemeldet hat, stehen in der Liste mit «Uhr» und in der Kurve.',
    'Open Me › Reminders on the phone › Daily: switch on «Weigh-in»; it comes on Sunday at 8:00 when the last 7 days have no weight.': 'Öffne Ich › Erinnerungen aufs Handy › Täglich: Schalte «Wiegen» ein; die Erinnerung kommt am Sonntag um 8:00, wenn die letzten 7 Tage kein Gewicht haben.',
  },
};
