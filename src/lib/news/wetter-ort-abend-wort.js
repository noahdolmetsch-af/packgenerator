// «Wetter: Ortswahl oben, Abend-Kacheln, bestes Fenster einmal» (thread «Wetter-Bereich mit impeccable testen», Noah «1-5a» 29.12.2026, Fragen 2a 3a 4a)
export default {
  title: 'Weather: place on top, tomorrow in the evening, best window once',
  lead: 'The place choice stands at the top, the evening tiles show tomorrow, and the best window is shown once with its rating named.',
  points: [
    { text: 'The choice «Home place / Next tour» now stands right under the short answer, before the tour card; the line «Your body today» left the tour card', go: { href: '#/wetter', where: 'Weather › Now: the card with the place just under the short answer.' } },
    { text: 'From 18:00 the snow line and fog line tiles show tomorrow (6, 9, 12, 15 h) with «Tomorrow» above, not hours that are over', go: { href: '#/wetter', where: 'Weather › Now: the card «Snow, fog and height» (in the evening).' } },
    { text: 'Planen shows the best window once, then only the other days; the rating reads «Weather: good», «Weather: fair», «Weather: poor» or «Weather: bad»', go: { href: '#/wetter?tab=planen', where: 'Weather › Plan: the card «Best time for a ride».' } },
  ],
  small: [],
  test: [
    'Open Weather › Now: the place choice and the search stand right under the short answer, then the card «For your tour».',
    'After 18:00 open the card «Snow, fog and height»: the tiles show 6, 9, 12 and 15 h under «Tomorrow».',
    'Open Weather › Plan: «Best: …» appears once with «Weather: …» at its end; below, only «Other days».',
  ],
  since: [],
  de: {
    'Weather: place on top, tomorrow in the evening, best window once': 'Wetter: Ort oben, abends der morgige Tag, bestes Fenster einmal',
    'The place choice stands at the top, the evening tiles show tomorrow, and the best window is shown once with its rating named.': 'Die Ortswahl steht oben, die Abend-Kacheln zeigen morgen, und das beste Fenster steht einmal mit benannter Bewertung.',
    'The choice «Home place / Next tour» now stands right under the short answer, before the tour card; the line «Your body today» left the tour card': 'Die Wahl «Wohnort / Nächste Tour» steht jetzt direkt unter der Kurzantwort, vor der Tourkarte; die Zeile «Dein Körper heute» ist aus der Tourkarte weg',
    'Weather › Now: the card with the place just under the short answer.': 'Wetter › Jetzt: die Karte mit dem Ort direkt unter der Kurzantwort.',
    'From 18:00 the snow line and fog line tiles show tomorrow (6, 9, 12, 15 h) with «Tomorrow» above, not hours that are over': 'Ab 18 Uhr zeigen die Kacheln von Schneefall- und Nebelgrenze morgen (6, 9, 12, 15 Uhr) mit «Morgen» darüber, nicht Stunden, die schon vorbei sind',
    'Weather › Now: the card «Snow, fog and height» (in the evening).': 'Wetter › Jetzt: die Karte «Schnee, Nebel und Höhe» (abends).',
    'Planen shows the best window once, then only the other days; the rating reads «Weather: good», «Weather: fair», «Weather: poor» or «Weather: bad»': 'Planen zeigt das beste Fenster einmal, danach nur die anderen Tage; die Bewertung heisst «Wetter: gut», «Wetter: mittel», «Wetter: mässig» oder «Wetter: schlecht»',
    'Weather › Plan: the card «Best time for a ride».': 'Wetter › Planen: die Karte «Beste Zeit für eine Fahrt».',
    'Open Weather › Now: the place choice and the search stand right under the short answer, then the card «For your tour».': 'Öffne Wetter › Jetzt: Die Ortswahl und die Suche stehen direkt unter der Kurzantwort, danach die Karte «Für deine Tour».',
    'After 18:00 open the card «Snow, fog and height»: the tiles show 6, 9, 12 and 15 h under «Tomorrow».': 'Öffne nach 18 Uhr die Karte «Schnee, Nebel und Höhe»: Die Kacheln zeigen 6, 9, 12 und 15 Uhr unter «Morgen».',
    'Open Weather › Plan: «Best: …» appears once with «Weather: …» at its end; below, only «Other days».': 'Öffne Wetter › Planen: «Am besten: …» steht einmal mit «Wetter: …» am Ende; darunter nur «Andere Tage».',
  },
};
