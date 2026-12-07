// «Tourenbuch nennt seinen Zeitraum» (Noah «1a» 07.12.2026, Gesamtklicktest B2) und die Schlafzeiten der Woche passen in ihre Spalten
export default {
  title: 'The Tour book names its period',
  lead: 'The Tour book counts all years, Trips and Look back count 12 months. Now the Tour book says so.',
  points: [
    { text: 'Tour book: the line under the title says «… entries in all years · … debriefs missing», so it no longer looks like it contradicts Trips', go: { href: '#/debrief/logbook', where: 'Tour book: the line under the title ends with «in all years».' } },
    { text: 'Week (Look back): the sleep hours per day fit their columns at a laptop width of 1440 × 800', go: { href: '#/auswerten/woche', where: 'Look back › Week: under «Sleep» every day shows its hours, none is cut off.' } },
  ],
  small: [],
  test: [
    'Open Tour book: the line under the title reads «… entries in all years · … debriefs missing»; on Trips the count says «… ridden in 12 months · … wait for your review».',
    'On a computer (1440 × 800) open Look back › Week and look at «Sleep»: every day shows its hours (for example 7.1) and none is cut off.',
  ],
  since: [],
  de: {
    'The Tour book names its period': 'Das Tourenbuch nennt seinen Zeitraum',
    'The Tour book counts all years, Trips and Look back count 12 months. Now the Tour book says so.': 'Das Tourenbuch zählt alle Jahre, Touren und Rückblick zählen 12 Monate. Jetzt sagt das Tourenbuch es.',
    'Tour book: the line under the title says «… entries in all years · … debriefs missing», so it no longer looks like it contradicts Trips': 'Tourenbuch: Die Zeile unter dem Titel sagt «… Einträge in allen Jahren · … Rückblicke fehlen», so wirkt es nicht mehr wie ein Widerspruch zu Touren',
    'Tour book: the line under the title ends with «in all years».': 'Tourenbuch: Die Zeile unter dem Titel endet mit «in allen Jahren».',
    'Week (Look back): the sleep hours per day fit their columns at a laptop width of 1440 × 800': 'Woche (Rückblick): Die Schlafstunden pro Tag passen bei einer Laptop-Breite von 1440 × 800 in ihre Spalten',
    'Look back › Week: under «Sleep» every day shows its hours, none is cut off.': 'Rückblick › Woche: Unter «Schlafen» zeigt jeder Tag seine Stunden, keine ist abgeschnitten.',
    'Open Tour book: the line under the title reads «… entries in all years · … debriefs missing»; on Trips the count says «… ridden in 12 months · … wait for your review».': 'Tourenbuch öffnen: Die Zeile unter dem Titel lautet «… Einträge in allen Jahren · … Rückblicke fehlen»; auf Touren steht «… gefahren in 12 Monaten · … warten auf deinen Rückblick».',
    'On a computer (1440 × 800) open Look back › Week and look at «Sleep»: every day shows its hours (for example 7.1) and none is cut off.': 'Am Computer (1440 × 800) Rückblick › Woche öffnen und «Schlafen» ansehen: Jeder Tag zeigt seine Stunden (zum Beispiel 7,1), keine ist abgeschnitten.',
  },
};
