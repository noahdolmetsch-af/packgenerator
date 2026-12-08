// «Zeiten schreiben wir überall gleich» (Noah «2a» 07.12.2026) und «Tourenbuch nennt seinen Zeitraum» (Noah «1a», Gesamtklicktest B2)
export default {
  title: 'Times are written the same everywhere',
  lead: 'A time reads «7 h 05» or «34 min» on every page, and the Tour book names its period.',
  points: [
    { text: 'Look back, Training, Today and the Tours write times as «7 h 05», «2 h» or «34 min» (under an hour only minutes), no more «7:05», «Std.» or «h:mm»', go: { href: '#/auswerten/woche', where: 'Look back › Week: the five numbers, the strip and the sleep per day read «7 h 05» or «34 min».' } },
    { text: 'Look back › Week, Sleep: every day shows its time in two short lines («7 h» above «36») and nothing is cut off at 1440 × 800', go: { href: '#/auswerten/woche', where: 'Look back › Week: under «Sleep» every day shows its time, none is cut off.' } },
    { text: 'Tour book: the line under the title says «… entries in all years · … debriefs missing», so it no longer looks like it contradicts Trips', go: { href: '#/debrief/logbook', where: 'Tour book: the line under the title ends with «in all years».' } },
  ],
  small: [],
  test: [
    'Open Look back › Week: the hours of the week read like «7 h 05» or «34 min», on Training › Week the same, and on Today the card «This week».',
    'On a computer (1440 × 800) look at «Sleep» under Look back › Week: every day shows its time (for example «7 h» above «36») and none is cut off.',
    'Open Tour book: the line under the title reads «… entries in all years · … debriefs missing»; on Trips the count says «… ridden in 12 months · … wait for your review».',
  ],
  since: [],
  de: {
    'Times are written the same everywhere': 'Zeiten schreiben wir überall gleich',
    'A time reads «7 h 05» or «34 min» on every page, and the Tour book names its period.': 'Eine Zeit heisst auf jeder Seite «7 h 05» oder «34 min», und das Tourenbuch nennt seinen Zeitraum.',
    'Look back, Training, Today and the Tours write times as «7 h 05», «2 h» or «34 min» (under an hour only minutes), no more «7:05», «Std.» or «h:mm»': 'Rückblick, Training, Heute und Touren schreiben Zeiten als «7 h 05», «2 h» oder «34 min» (unter einer Stunde nur Minuten), kein «7:05», «Std.» oder «h:mm» mehr',
    'Look back › Week: the five numbers, the strip and the sleep per day read «7 h 05» or «34 min».': 'Rückblick › Woche: Die fünf Zahlen, der Streifen und der Schlaf pro Tag lesen sich «7 h 05» oder «34 min».',
    'Look back › Week, Sleep: every day shows its time in two short lines («7 h» above «36») and nothing is cut off at 1440 × 800': 'Rückblick › Woche, Schlafen: Jeder Tag zeigt seine Zeit in zwei kurzen Zeilen («7 h» über «36»), bei 1440 × 800 ist nichts abgeschnitten',
    'Look back › Week: under «Sleep» every day shows its time, none is cut off.': 'Rückblick › Woche: Unter «Schlafen» zeigt jeder Tag seine Zeit, keine ist abgeschnitten.',
    'Tour book: the line under the title says «… entries in all years · … debriefs missing», so it no longer looks like it contradicts Trips': 'Tourenbuch: Die Zeile unter dem Titel sagt «… Einträge in allen Jahren · … Rückblicke fehlen», so wirkt es nicht mehr wie ein Widerspruch zu Touren',
    'Tour book: the line under the title ends with «in all years».': 'Tourenbuch: Die Zeile unter dem Titel endet mit «in allen Jahren».',
    'Open Look back › Week: the hours of the week read like «7 h 05» or «34 min», on Training › Week the same, and on Today the card «This week».': 'Rückblick › Woche öffnen: Die Stunden der Woche lesen sich wie «7 h 05» oder «34 min», auf Training › Woche genauso, und auf Heute die Karte «Diese Woche».',
    'On a computer (1440 × 800) look at «Sleep» under Look back › Week: every day shows its time (for example «7 h» above «36») and none is cut off.': 'Am Computer (1440 × 800) unter Rückblick › Woche «Schlafen» ansehen: Jeder Tag zeigt seine Zeit (zum Beispiel «7 h» über «36»), keine ist abgeschnitten.',
    'Open Tour book: the line under the title reads «… entries in all years · … debriefs missing»; on Trips the count says «… ridden in 12 months · … wait for your review».': 'Tourenbuch öffnen: Die Zeile unter dem Titel lautet «… Einträge in allen Jahren · … Rückblicke fehlen»; auf Touren steht «… gefahren in 12 Monaten · … warten auf deinen Rückblick».',
  },
};
