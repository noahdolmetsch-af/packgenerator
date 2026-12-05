// «Rennplanung» (Noah 05.12.2026 «1a 2a 3a 4a 5b»): der erste Reiter «Planung» in jedem Rennen
export default {
  ohneBild: 'The tab «Planning» lives inside a single race, which the picture tool cannot open from the list of races.',
  title: 'Race planning on one page',
  lead: 'Every race has a new first tab «Planning» with all the points you plan before a long race, in order and with their state.',
  points: [
    { text: 'In a race, the tab «Planning»: 21 points in four groups (decide, bike, kit, train and test). Each shows where it stands and leads to the place where you do it', go: { href: '#/race', steps: [{ text: 'Race planning|tab' }] } },
    { text: 'A point ticks itself when the race knows the answer (bike, route, supply, packed things); everything else you tick off yourself, and a tap on the circle takes the tick back', go: { href: '#/race', steps: [{ text: 'Race planning|tab' }] } },
  ],
  test: [
    'Open a race under Trips › Races. The first tab is «Planning».',
    'The count on top (for example «3 of 21») follows what the race already knows: bike, route, supply gaps, packed things.',
    'Tap the circle of a point: it counts as done. Tap it again: the tick is gone.',
    'Tap the row of a point: it leads to the place where you do it.',
  ],
  since: [],
  de: {
    'Race planning on one page': 'Die Rennplanung auf einer Seite',
    'Every race has a new first tab «Planning» with all the points you plan before a long race, in order and with their state.': 'Jedes Rennen hat einen neuen ersten Reiter «Planung» mit allen Punkten, die du vor einem langen Rennen planst, der Reihe nach und mit ihrem Stand.',
    'In a race, the tab «Planning»: 21 points in four groups (decide, bike, kit, train and test). Each shows where it stands and leads to the place where you do it': 'Im Rennen der Reiter «Planung»: 21 Punkte in vier Gruppen (Entscheiden, Velo, Ausrüstung, Training und Test). Jeder zeigt seinen Stand und führt dorthin, wo du ihn erledigst',
    'A point ticks itself when the race knows the answer (bike, route, supply, packed things); everything else you tick off yourself, and a tap on the circle takes the tick back': 'Ein Punkt hakt sich selbst ab, wenn das Rennen die Antwort kennt (Velo, Route, Nachschub, gepackte Dinge); alles andere hakst du selbst ab, und ein Tipp auf den Kreis nimmt den Haken zurück',
    'Open a race under Trips › Races. The first tab is «Planning».': 'Öffne ein Rennen unter Touren › Rennen. Der erste Reiter heisst «Planung».',
    'The count on top (for example «3 of 21») follows what the race already knows: bike, route, supply gaps, packed things.': 'Die Zahl oben (zum Beispiel «3 von 21») folgt dem, was das Rennen schon weiss: Velo, Route, Lücken beim Nachschub, gepackte Dinge.',
    'Tap the circle of a point: it counts as done. Tap it again: the tick is gone.': 'Tippe auf den Kreis eines Punkts: Er zählt als erledigt. Tippe nochmal: Der Haken ist weg.',
    'Tap the row of a point: it leads to the place where you do it.': 'Tippe auf die Zeile eines Punkts: Sie führt dorthin, wo du ihn erledigst.',
  },
};
