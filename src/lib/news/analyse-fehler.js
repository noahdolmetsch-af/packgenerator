// «Analyse: sechs Fehler behoben» (Noah 05.12.2026 «1a», Prüfung der Analyse-Seiten)
export default {
  title: 'Analysis: six mistakes fixed',
  lead: 'Auswerten › Analyse no longer shows silly wear months, says where its numbers come from, and writes every period plainly.',
  points: [
    { text: 'Wear shows «km left» without a month when the part would last about 3 years or more, so «May 2052» is gone', go: { href: '#/auswerten/analyse', where: 'Open Analyse › Bikes: the wear lines under each bike.' } },
    { text: 'Bikes: a line under the km says the sum, which bike has no counted ride, and that Strava in the overview can show more; every card names its period', go: { href: '#/auswerten/analyse', where: 'Open Analyse › Bikes and read the line under the km bars.' } },
    { text: 'Before and after a trip: the change is worked out from the numbers on the page (51 to 49 is −2), and a run without a gap shows a dash instead of 0', go: { href: '#/auswerten/analyse', where: 'Open Analyse › Compare (needs a past trip) and Records.' } },
  ],
  small: [{ box: 'new', text: 'Decimals keep the Swiss writing with a point, as everywhere in the app.' }],
  test: [
    'Open Auswerten › Analyse › Bikes: under the bars stands «Together … km in … days», and a bike without a ride is named.',
    'Under a bike no month in the far future stands in the wear list, only «noch … km».',
    'Open Records: «Longest gap» shows a dash where there is no gap, and the headline of the best values names the 2 years.',
  ],
  since: [],
  de: {
    'Analysis: six mistakes fixed': 'Analyse: sechs Fehler behoben',
    'Auswerten › Analyse no longer shows silly wear months, says where its numbers come from, and writes every period plainly.': 'Auswerten › Analyse zeigt keine unsinnigen Verschleiss-Monate mehr, sagt, woher die Zahlen kommen, und schreibt jeden Zeitraum klar hin.',
    'Wear shows «km left» without a month when the part would last about 3 years or more, so «May 2052» is gone': 'Beim Verschleiss steht «noch … km» ohne Monat, wenn das Teil noch etwa 3 Jahre oder länger hält. «Mai 2052» ist weg',
    'Open Analyse › Bikes: the wear lines under each bike.': 'Analyse › Velos öffnen: die Verschleiss-Zeilen unter jedem Velo.',
    'Bikes: a line under the km says the sum, which bike has no counted ride, and that Strava in the overview can show more; every card names its period': 'Velos: Eine Zeile unter den km nennt die Summe, welches Velo keine gezählte Fahrt hat und dass Strava im Überblick mehr zeigen kann; jede Karte nennt ihren Zeitraum',
    'Open Analyse › Bikes and read the line under the km bars.': 'Analyse › Velos öffnen und die Zeile unter den km-Balken lesen.',
    x: 'Die längste Serie nennt ihren Zeitraum («in 30 Tagen»), die Bestwerte sagen «letzte 2 Jahre, egal welcher Zeitraum», das Diagramm über 12 Wochen sagt, dass es den Zeitraum nicht beachtet',
    'Before and after a trip: the change is worked out from the numbers on the page (51 to 49 is −2), and a run without a gap shows a dash instead of 0': 'Vor und nach einer Tour: Die Änderung wird aus den Zahlen auf der Seite gerechnet (51 zu 49 ist −2), und eine Serie ohne Lücke zeigt einen Strich statt 0',
    'Open Analyse › Compare (needs a past trip) and Records.': 'Analyse › Vergleiche (braucht eine vergangene Tour) und Rekorde öffnen.',
    'Decimals keep the Swiss writing with a point, as everywhere in the app.': 'Dezimalzahlen bleiben in der Schweizer Schreibweise mit Punkt, wie überall in der App.',
    'Open Auswerten › Analyse › Bikes: under the bars stands «Together … km in … days», and a bike without a ride is named.': 'Öffne Auswerten › Analyse › Velos: unter den Balken steht «Zusammen … km in … Tagen», und ein Velo ohne Fahrt wird genannt.',
    'Under a bike no month in the far future stands in the wear list, only «noch … km».': 'Unter einem Velo steht in der Verschleiss-Liste kein Monat in ferner Zukunft, nur «noch … km».',
    'Open Records: «Longest gap» shows a dash where there is no gap, and the headline of the best values names the 2 years.': 'Öffne Rekorde: «Längste Lücke» zeigt einen Strich, wo es keine Lücke gibt, und die Zeile der Bestwerte nennt die 2 Jahre.',
  },
};
