// «Laufband der Uhr zählt für Rennen indoor» (Reparatur, Noah 14.12.2026 «Automatisch erkennen von indoor rennen funktioniert nicht»)
export default {
  title: 'A treadmill run of the watch counts for your indoor run',
  lead: 'A workout the watch records as treadmill now ticks your own sport «Rennen indoor» (or «Laufband») by itself, no longer «Laufen».',
  points: [
    { text: 'A treadmill workout of the watch counts by itself for «Rennen indoor» when you have that sport; running outdoors stays «Laufen», spinning stays «Indoor-Velo»', go: { href: '#/flow', where: 'Today › Done today: the tick of the watch workout.' } },
  ],
  small: [],
  test: [
    'Do a workout on the treadmill with the watch. After the next sync Today ticks «Rennen indoor» by itself, with the minutes of the watch.',
    'A run outdoors still ticks «Laufen», a spinning workout «Indoor-Velo».',
  ],
  since: [],
  ohneBild: 'The repair changes which sport the watch tick goes to, not how a page looks; see the pictures of the pull request.',
  de: {
    'A treadmill run of the watch counts for your indoor run': 'Ein Laufband der Uhr zählt für dein Rennen indoor',
    'A workout the watch records as treadmill now ticks your own sport «Rennen indoor» (or «Laufband») by itself, no longer «Laufen».': 'Ein Training, das die Uhr als Laufband aufzeichnet, hakt jetzt von selbst deine eigene Sportart «Rennen indoor» (oder «Laufband») ab, nicht mehr «Laufen».',
    'A treadmill workout of the watch counts by itself for «Rennen indoor» when you have that sport; running outdoors stays «Laufen», spinning stays «Indoor-Velo»': 'Ein Laufband-Training der Uhr zählt von selbst für «Rennen indoor», wenn du diese Sportart hast; Laufen draussen bleibt «Laufen», Spinning bleibt «Indoor-Velo»',
    'Today › Done today: the tick of the watch workout.': 'Heute › Heute abhaken: der Haken des Uhr-Trainings.',
    'Do a workout on the treadmill with the watch. After the next sync Today ticks «Rennen indoor» by itself, with the minutes of the watch.': 'Mach mit der Uhr ein Training auf dem Laufband. Nach dem nächsten Abgleich hakt Heute von selbst «Rennen indoor» ab, mit den Minuten der Uhr.',
    'A run outdoors still ticks «Laufen», a spinning workout «Indoor-Velo».': 'Ein Lauf draussen hakt weiter «Laufen» ab, ein Spinning-Training «Indoor-Velo».',
  },
};
