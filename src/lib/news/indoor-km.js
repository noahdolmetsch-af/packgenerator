// «Indoor-Fahrten»: Indoor-km zählen, Spinning der Uhr zählt von selbst, Strava gewinnt (Noah 30.11.2026 «1b 2a 3a», Thread «Abhaken auf einen Blick verbessern»)
export default {
  title: 'Indoor rides count',
  lead: 'Your indoor km count like all km, spinning of the watch counts by itself, and a ride from Strava replaces the same ride of the watch.',
  points: [
    { text: 'Indoor rides without a bike (trainer, Zwift, Kickr) now count in the km of the week, the month, the year and your milestones', go: { href: '#/auswerten/woche', where: 'Auswerten › Woche and Heute: the km of cycling now include the rides on the trainer.' } },
    { text: '«Spinning» and indoor bike of your watch tick «Indoor ride» by themselves, and you can stop it under «Counted automatically»', go: { href: '#/flow/sports', where: 'Aktiv › Meine Aktivitäten: once the rule has counted something, the line «Counted automatically» names it and has the button to stop it.' } },
    { text: 'When the ride from Strava comes after the watch, it replaces the tick of the watch: one tick, with the better minutes and km', go: { href: '#/flow/sports', where: 'Aktiv: after the next Strava update, a ride on the trainer has one tick, not two.' } },
  ],
  small: [],
  test: [
    'Open Auswerten › Woche and look at the km of cycling: the rides on the trainer are in it.',
    'Open Aktiv › Meine Aktivitäten and find «Counted automatically»: spinning of the watch is named, with the button to stop it.',
  ],
  since: [],
  de: {
    'Indoor rides count': 'Indoor-Fahrten zählen',
    'Your indoor km count like all km, spinning of the watch counts by itself, and a ride from Strava replaces the same ride of the watch.': 'Deine Indoor-km zählen wie alle km, Spinning der Uhr zählt von selbst, und eine Fahrt von Strava ersetzt dieselbe Fahrt der Uhr.',
    'Indoor rides without a bike (trainer, Zwift, Kickr) now count in the km of the week, the month, the year and your milestones': 'Indoor-Fahrten ohne Velo (Rolle, Zwift, Kickr) zählen jetzt in den km der Woche, des Monats, des Jahres und bei deinen Meilensteinen',
    'Auswerten › Woche and Heute: the km of cycling now include the rides on the trainer.': 'Auswerten › Woche und Heute: die Velo-km enthalten jetzt die Fahrten auf der Rolle.',
    '«Spinning» and indoor bike of your watch tick «Indoor ride» by themselves, and you can stop it under «Counted automatically»': '«Spinning» und Indoor-Velo deiner Uhr haken «Indoor-Velo» von selbst ab, und du kannst es unter «Automatisch gezählt» abstellen',
    'Aktiv › Meine Aktivitäten: once the rule has counted something, the line «Counted automatically» names it and has the button to stop it.': 'Aktiv › Meine Aktivitäten: sobald die Regel etwas gezählt hat, nennt die Zeile «Automatisch gezählt» sie und hat den Knopf zum Abstellen.',
    'When the ride from Strava comes after the watch, it replaces the tick of the watch: one tick, with the better minutes and km': 'Kommt die Fahrt von Strava nach der Uhr, ersetzt sie den Haken der Uhr: ein Haken, mit den besseren Minuten und km',
    'Aktiv: after the next Strava update, a ride on the trainer has one tick, not two.': 'Aktiv: nach dem nächsten Strava-Abgleich hat eine Fahrt auf der Rolle einen Haken, nicht zwei.',
    'Open Auswerten › Woche and look at the km of cycling: the rides on the trainer are in it.': 'Öffne Auswerten › Woche und schau auf die Velo-km: die Fahrten auf der Rolle sind dabei.',
    'Open Aktiv › Meine Aktivitäten and find «Counted automatically»: spinning of the watch is named, with the button to stop it.': 'Öffne Aktiv › Meine Aktivitäten und such «Automatisch gezählt»: Spinning der Uhr steht dort, mit dem Knopf zum Abstellen.',
  },
};
