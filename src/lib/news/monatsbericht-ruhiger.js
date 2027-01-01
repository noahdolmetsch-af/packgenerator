// «Monatsbericht ruhiger» (Noah 01.01.2027 «Keine Strava-Quelle: entweder raus oder sinnvoll erklären»): pieces without content stay out
export default {
  title: 'The monthly report says only what it knows',
  lead: 'No more «no Strava value» or «0 parts without a start point» in the monthly report of a bike.',
  points: [
    { text: 'The monthly report on Today names only what there is: rides and km, the difference to Strava once rides were imported from Strava\'s activities.csv, parts without a start point, the last source', go: { href: '#/bikes?tab=care', where: 'The card «Report …» on Today in the first week of a month, and «Report …» under «Q1 Gapless km» on a bike\'s care page.' } },
  ],
  small: [],
  test: [
    'In the first week of a month open Today: the report line of a bike has no «no Strava value» any more.',
    'Import an activities.csv from Strava: the line then adds «… km difference to Strava».',
  ],
  since: [],
  de: {
    'The monthly report says only what it knows': 'Der Monatsbericht sagt nur, was er weiss',
    'No more «no Strava value» or «0 parts without a start point» in the monthly report of a bike.': 'Im Monatsbericht eines Velos steht nicht mehr «kein Strava-Stand» oder «0 Teile ohne Startpunkt».',
    'The monthly report on Today names only what there is: rides and km, the difference to Strava once rides were imported from Strava\'s activities.csv, parts without a start point, the last source': 'Der Monatsbericht auf Heute nennt nur, was es gibt: Fahrten und km, die Abweichung zu Strava sobald eine activities.csv von Strava importiert wurde, Teile ohne Startpunkt, die letzte Quelle',
    'The card «Report …» on Today in the first week of a month, and «Report …» under «Q1 Gapless km» on a bike\'s care page.': 'Die Karte «Monatsbericht …» auf Heute in der ersten Woche eines Monats und «Bericht …» unter «Lückenlose km» auf der Pflege-Seite eines Velos.',
    'In the first week of a month open Today: the report line of a bike has no «no Strava value» any more.': 'Öffne in der ersten Woche eines Monats Heute: Die Berichtszeile eines Velos hat kein «kein Strava-Stand» mehr.',
    'Import an activities.csv from Strava: the line then adds «… km difference to Strava».': 'Importiere eine activities.csv von Strava: Die Zeile nennt dann zusätzlich «… km Abweichung zu Strava».',
  },
};
