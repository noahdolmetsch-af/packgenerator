// «Auswerten › Woche: eine Woche, eine Rechnung» (Noah 05.12.2026 «1a», impeccable-Prüfung des Wochenrückblicks mit seinen Daten)
export default {
  title: 'One week, one calculation',
  lead: 'On Auswerten › Week the week now runs Monday to Sunday everywhere, and hours, units and days come from one calculation, so the same week no longer shows four different numbers.',
  points: [
    { text: 'The period «Week» is the calendar week Monday to Sunday (the running one up to today), not the last 7 days; ‹ › move by whole weeks', go: { href: '#/auswerten/woche', where: 'Open Auswerten › Week and look at the period under the title.' } },
    { text: 'Report, week volume, Wochenrückblick, strip and outlook count the same hours, units and days; daily habits like brushing teeth are no training day', go: { href: '#/auswerten/woche', where: 'Open Auswerten › Week and compare the hours in the report with the week volume and the Wochenrückblick.' } },
    { text: 'The line «Your day and your week» says that it compares the measured time only', go: { href: '#/auswerten/woche', where: 'Open Auswerten › Week › Your day and your week.' } },
  ],
  small: [{ box: 'new', text: 'On a Monday the running week has only one day; the arrow ‹ shows the week before.' }],
  test: [
    'Open Auswerten › Week: the period shows Monday to today, and the hours in the report are the same as in the week volume and in the Wochenrückblick below.',
    'Tap ‹ in the period: a whole week Monday to Sunday appears.',
  ],
  since: [],
  de: {
    'One week, one calculation': 'Eine Woche, eine Rechnung',
    'On Auswerten › Week the week now runs Monday to Sunday everywhere, and hours, units and days come from one calculation, so the same week no longer shows four different numbers.': 'Auf Auswerten › Woche läuft die Woche jetzt überall von Montag bis Sonntag, und Stunden, Einheiten und Tage kommen aus einer Rechnung, darum zeigt dieselbe Woche nicht mehr vier verschiedene Zahlen.',
    'The period «Week» is the calendar week Monday to Sunday (the running one up to today), not the last 7 days; ‹ › move by whole weeks': 'Der Zeitraum «Woche» ist die Kalenderwoche von Montag bis Sonntag (die laufende bis heute), nicht mehr die letzten 7 Tage; ‹ › springen um ganze Wochen',
    'Open Auswerten › Week and look at the period under the title.': 'Auswerten › Woche öffnen und den Zeitraum unter dem Titel ansehen.',
    'Report, week volume, Wochenrückblick, strip and outlook count the same hours, units and days; daily habits like brushing teeth are no training day': 'Bericht, Wochenpensum, Wochenrückblick, Streifen und Blick nach vorn zählen dieselben Stunden, Einheiten und Tage; tägliche Gewohnheiten wie Zähneputzen sind kein Trainingstag',
    'Open Auswerten › Week and compare the hours in the report with the week volume and the Wochenrückblick.': 'Auswerten › Woche öffnen und die Stunden im Bericht mit dem Wochenpensum und dem Wochenrückblick vergleichen.',
    'The line «Your day and your week» says that it compares the measured time only': 'Die Zeile «Dein Tag und deine Woche» sagt, dass sie nur die gemessene Zeit vergleicht',
    'Open Auswerten › Week › Your day and your week.': 'Auswerten › Woche › Dein Tag und deine Woche öffnen.',
    'On a Monday the running week has only one day; the arrow ‹ shows the week before.': 'Am Montag hat die laufende Woche nur einen Tag; der Pfeil ‹ zeigt die Woche davor.',
    'Open Auswerten › Week: the period shows Monday to today, and the hours in the report are the same as in the week volume and in the Wochenrückblick below.': 'Öffne Auswerten › Woche: Der Zeitraum zeigt Montag bis heute, und die Stunden im Bericht sind dieselben wie im Wochenpensum und im Wochenrückblick weiter unten.',
    'Tap ‹ in the period: a whole week Monday to Sunday appears.': 'Tippe im Zeitraum auf ‹: Eine ganze Woche von Montag bis Sonntag erscheint.',
  },
};
