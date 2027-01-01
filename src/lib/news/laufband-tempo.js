// «Tempo auf dem Laufband» (Noah 01.01.2027 «1c 2a 3c und d 4a», Thread «Laufband-Tempo erfassen und Aktivitäten kürzen», Schritt 2): Tempo eintippen, Strecke = Tempo mal Zeit
export default {
  title: 'Speed on the treadmill',
  lead: 'Type the speed of your treadmill run: the distance is then speed times time, not the guess of the watch.',
  points: [
    { text: 'After a treadmill workout the page asks once «At what speed did you run on the treadmill?»; a speed from your note («Tempo: 10.9 km/h») is offered', go: { href: '#/flow/alle', where: 'Training › Activities › a treadmill workout › below the numbers.' } },
    { text: '«Speed …» opens a window: one speed for the whole time, or «Add a section» for intervals, zone 2 or over-under, each with its minutes and speed', go: { href: '#/flow/alle', where: 'Training › Activities › a treadmill workout › «Speed …».' } },
    { text: 'The distance, the speed and the pace per km stand in the tiles; a cut counts, and «Use the distance of the watch» takes it all back', go: { href: '#/flow/alle', where: 'Training › Activities › a treadmill workout.' } },
  ],
  small: [],
  test: [
    'Open a treadmill workout on Training › Activities.',
    'Type the speed in the question under the numbers and save: the distance reads speed times time, the tile «Speed» appears.',
    'Tap «Speed …», add a section, give both sections minutes and a speed and save.',
    'Tap «Use the distance of the watch»: the guess of the watch is back.',
  ],
  since: [],
  ohneBild: 'The pictures of the pull request show the question, the window and the page.',
  de: {
    'Speed on the treadmill': 'Tempo auf dem Laufband',
    'Type the speed of your treadmill run: the distance is then speed times time, not the guess of the watch.': 'Tipp das Tempo deines Laufbandlaufs ein: Die Strecke ist dann Tempo mal Zeit und nicht die Schätzung der Uhr.',
    'After a treadmill workout the page asks once «At what speed did you run on the treadmill?»; a speed from your note («Tempo: 10.9 km/h») is offered': 'Nach einem Laufband-Training fragt die Seite einmal «Mit welchem Tempo bist du auf dem Laufband gelaufen?»; ein Tempo aus deiner Notiz («Tempo: 10.9 km/h») wird vorgeschlagen',
    'Training › Activities › a treadmill workout › below the numbers.': 'Training › Aktivitäten › ein Laufband-Training › unter den Zahlen.',
    '«Speed …» opens a window: one speed for the whole time, or «Add a section» for intervals, zone 2 or over-under, each with its minutes and speed': '«Tempo …» öffnet ein Fenster: ein Tempo für die ganze Zeit, oder «Abschnitt hinzufügen» für Intervalle, Zone 2 oder Over-Under, jeder mit seinen Minuten und seinem Tempo',
    'Training › Activities › a treadmill workout › «Speed …».': 'Training › Aktivitäten › ein Laufband-Training › «Tempo …».',
    'The distance, the speed and the pace per km stand in the tiles; a cut counts, and «Use the distance of the watch» takes it all back': 'Strecke, Tempo und Pace pro km stehen in den Kacheln; eine Kürzung zählt, und «Strecke der Uhr nehmen» nimmt alles zurück',
    'Training › Activities › a treadmill workout.': 'Training › Aktivitäten › ein Laufband-Training.',
    'Open a treadmill workout on Training › Activities.': 'Öffne unter Training › Aktivitäten ein Laufband-Training.',
    'Type the speed in the question under the numbers and save: the distance reads speed times time, the tile «Speed» appears.': 'Tipp das Tempo in die Frage unter den Zahlen und speichere: Die Strecke zeigt Tempo mal Zeit, die Kachel «Tempo» erscheint.',
    'Tap «Speed …», add a section, give both sections minutes and a speed and save.': 'Tipp auf «Tempo …», füge einen Abschnitt hinzu, gib beiden Abschnitten Minuten und ein Tempo und speichere.',
    'Tap «Use the distance of the watch»: the guess of the watch is back.': 'Tipp auf «Strecke der Uhr nehmen»: Die Schätzung der Uhr ist zurück.',
  },
};
