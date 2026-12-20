// «Und gestern Abend?» und zwei Knöpfe in der Morgen-Mitteilung (Noah 19.12.2026 «1-5a», Frage 2a, Thread «Lücken in meinen Daten erfassen»)
export default {
  title: 'Missed an evening? Answer it in the morning',
  lead: 'A missed evening is caught up the next morning, and the morning message lets you answer with one tap.',
  points: [
    { text: 'In the morning, after sleep and battery, the question on Today asks «And yesterday evening?» when the mood and the satisfaction of yesterday stayed open', go: { href: '#/', where: 'Shows in the morning until noon, after the morning questions, when yesterday evening stayed open.' } },
    { text: 'The morning message has two buttons, «Good» and «Tired»: one tap keeps your battery without opening the app', go: { href: '#/me/push' } },
  ],
  small: [],
  test: [
    'Leave the evening questions open one evening. The next morning, answer sleep and battery on Today: the question asks «And yesterday evening?»; a tap keeps it for yesterday.',
    'With the morning message switched on (Me › Reminders on the phone › Daily), tap «Good» in the message: the next time you open the app, the battery of the day shows 7.',
  ],
  since: [],
  de: {
    'Missed an evening? Answer it in the morning': 'Einen Abend verpasst? Am Morgen nachtragen',
    'A missed evening is caught up the next morning, and the morning message lets you answer with one tap.': 'Ein verpasster Abend wird am nächsten Morgen nachgeholt, und in der Morgen-Mitteilung antwortest du mit einem Tipp.',
    'In the morning, after sleep and battery, the question on Today asks «And yesterday evening?» when the mood and the satisfaction of yesterday stayed open': 'Am Morgen fragt die Frage auf Heute nach Schlaf und Akku «Und gestern Abend?», wenn Stimmung und Zufriedenheit von gestern offen blieben',
    'Shows in the morning until noon, after the morning questions, when yesterday evening stayed open.': 'Steht am Morgen bis 12 Uhr nach den Morgenfragen, wenn gestern Abend offen blieb.',
    'The morning message has two buttons, «Good» and «Tired»: one tap keeps your battery without opening the app': 'Die Morgen-Mitteilung hat zwei Knöpfe, «Gut» und «Müde»: Ein Tipp speichert deinen Akku, ohne die App zu öffnen',
    'Leave the evening questions open one evening. The next morning, answer sleep and battery on Today: the question asks «And yesterday evening?»; a tap keeps it for yesterday.': 'Lass an einem Abend die Abendfragen offen. Am nächsten Morgen beantworte auf Heute Schlaf und Akku: Die Frage lautet «Und gestern Abend?»; ein Tipp speichert sie für gestern.',
    'With the morning message switched on (Me › Reminders on the phone › Daily), tap «Good» in the message: the next time you open the app, the battery of the day shows 7.': 'Mit eingeschalteter Morgen-Mitteilung (Ich › Erinnerungen aufs Handy › Täglich) tippe in der Mitteilung auf «Gut»: Beim nächsten Öffnen der App steht der Akku des Tages auf 7.',
  },
};
