// «Gleich zählen und schreiben» (Thread «Bereich Auswerten verbessern», 13.12.2026, Paket A): every time in Auswerten like «5 h 30»
export default {
  title: 'Times in Auswerten written one way',
  lead: 'Sleep, hours and sums of time now read like everywhere in the app: «5 h 30» or «34 min», never «5.5 h» or «0:23:04».',
  points: [
    { text: 'What the app knows, Correlations, Milestones, Sport year and the sport look back write hours as «6 h 05»', go: { href: '#/me/weiss', where: 'Auswerten › Verlauf › What the app knows.' } },
    { text: 'Overview: the focus cards and the sport page write their time as «23 min»; the mean of your answers has a dot like every other number', go: { href: '#/auswerten/uebersicht', where: 'Auswerten › Overview.' } },
    { text: 'What you learned says «own rides», because Strava and the watch count in the Wochenblick', go: { href: '#/gelernt', where: 'Auswerten › Wochenblick › Learned.' } },
  ],
  test: ['Open Auswerten › Verlauf › What the app knows: the usual sleep reads like «6 h 05 to 7 h 10».', 'Open the Overview: a focus card of Strava shows its time as «… h …» or «… min», not «0:23:04».', 'Open Erreicht › Milestones: an hours goal reads «4 h 42 of 5 h».'],
  since: [],
  de: {
    'Times in Auswerten written one way': 'Zeiten in Auswerten überall gleich geschrieben',
    'Sleep, hours and sums of time now read like everywhere in the app: «5 h 30» or «34 min», never «5.5 h» or «0:23:04».': 'Schlaf, Stunden und Zeitsummen stehen jetzt wie überall in der App: «5 h 30» oder «34 min», nie mehr «5.5 h» oder «0:23:04».',
    'What the app knows, Correlations, Milestones, Sport year and the sport look back write hours as «6 h 05»': 'Was die App weiss, Zusammenhänge, Meilensteine, Sportjahr und der Rückblick pro Sportart schreiben Stunden als «6 h 05».',
    'Auswerten › Verlauf › What the app knows.': 'Auswerten › Verlauf › Was die App weiss.',
    'Overview: the focus cards and the sport page write their time as «23 min»; the mean of your answers has a dot like every other number': 'Übersicht: Die Fokus-Karten und die Sportseite schreiben ihre Zeit als «23 min»; der Schnitt deiner Antworten hat einen Punkt wie jede andere Zahl.',
    'Auswerten › Overview.': 'Auswerten › Übersicht.',
    'What you learned says «own rides», because Strava and the watch count in the Wochenblick': '«Was die App gelernt hat» sagt «eigene Fahrten», weil Strava und die Uhr im Wochenblick zählen.',
    'Auswerten › Wochenblick › Learned.': 'Auswerten › Wochenblick › Erkenntnisse.',
    'Open Auswerten › Verlauf › What the app knows: the usual sleep reads like «6 h 05 to 7 h 10».': 'Öffne Auswerten › Verlauf › Was die App weiss: Der übliche Schlaf steht etwa als «6 h 05 bis 7 h 10».',
    'Open the Overview: a focus card of Strava shows its time as «… h …» or «… min», not «0:23:04».': 'Öffne die Übersicht: Eine Fokus-Karte von Strava zeigt ihre Zeit als «… h …» oder «… min», nicht «0:23:04».',
    'Open Erreicht › Milestones: an hours goal reads «4 h 42 of 5 h».': 'Öffne Erreicht › Meilensteine: Ein Stunden-Ziel steht als «4 h 42 von 5 h».',
  },
};
