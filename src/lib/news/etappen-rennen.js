// «Karte und Betten» bei den Rennen (Noah «1c 2a 3a» 19.12.2026, Thread «Etappen, Übernachtung und Karte bündeln»).
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Strategy», box «Stages».' };
export default {
  ohneBild: 'The tab «Strategy» lives inside a single race, which the picture tool cannot open from the list of races.',
  title: 'Map and beds in the race',
  lead: 'The stages of a race now have a map, and you choose the bed of each night.',
  points: [
    { text: 'The new button «Map and beds» under the stages shows the nights of your plan on the map, one colour per day', go: WHERE },
    { text: 'For every night the beds near the end of the day are listed; a tap makes one the place of that night and the plan recalculates at once, with the new day lengths and arrival times', go: WHERE },
    { text: 'On a narrow screen the days are cards, one under the other, instead of a wide table you had to swipe', go: WHERE },
  ],
  test: [
    'Open a race with a route (the sample race works) and the tab «Strategy». Under the stages tap «Map and beds».',
    'The map shows the days and the nights. Under night 2 tap one of the beds: it is marked, and the plan behind the window changes.',
    'Close the window: the stage of that day now ends at the bed and the arrival time moved; the select «Night» shows its name. Tap the bed again in the window to take it back.',
    'On the phone the days are cards: day, kilometres, climb, riding time, arrival and the place of the night.',
  ],
  since: [],
  de: {
    'The tab «Strategy» lives inside a single race, which the picture tool cannot open from the list of races.': 'Der Reiter «Strategie» liegt in einem einzelnen Rennen, das das Bildwerkzeug von der Rennliste aus nicht öffnen kann.',
    'Map and beds in the race': 'Karte und Betten im Rennen',
    'The stages of a race now have a map, and you choose the bed of each night.': 'Die Etappen eines Rennens haben jetzt eine Karte, und du wählst das Bett jeder Nacht.',
    'The new button «Map and beds» under the stages shows the nights of your plan on the map, one colour per day': 'Der neue Knopf «Karte und Betten» unter den Etappen zeigt die Nächte deines Plans auf der Karte, jeden Tag in einer Farbe.',
    'For every night the beds near the end of the day are listed; a tap makes one the place of that night and the plan recalculates at once, with the new day lengths and arrival times': 'Zu jeder Nacht stehen die Betten nahe dem Tagesende; ein Tipp macht eines zum Ort der Nacht, und der Plan rechnet sofort neu, mit den neuen Tageslängen und Ankunftszeiten.',
    'On a narrow screen the days are cards, one under the other, instead of a wide table you had to swipe': 'Auf einem schmalen Bildschirm sind die Tage Karten untereinander statt einer breiten Tabelle, die man wischen musste.',
    'In a single race under Trips › Races: tab «Strategy», box «Stages».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Strategie», Kasten «Etappen».',
    'Open a race with a route (the sample race works) and the tab «Strategy». Under the stages tap «Map and beds».': 'Öffne ein Rennen mit Strecke (das Muster-Rennen geht) und den Reiter «Strategie». Tippe unter den Etappen auf «Karte und Betten».',
    'The map shows the days and the nights. Under night 2 tap one of the beds: it is marked, and the plan behind the window changes.': 'Die Karte zeigt die Tage und die Nächte. Tippe bei Nacht 2 auf eines der Betten: Es ist markiert, und der Plan hinter dem Fenster ändert sich.',
    'Close the window: the stage of that day now ends at the bed and the arrival time moved; the select «Night» shows its name. Tap the bed again in the window to take it back.': 'Schliesse das Fenster: Die Etappe dieses Tages endet jetzt am Bett und die Ankunftszeit hat sich verschoben; die Auswahl «Nacht» zeigt seinen Namen. Tippe das Bett im Fenster nochmals an, um es zurückzunehmen.',
    'On the phone the days are cards: day, kilometres, climb, riding time, arrival and the place of the night.': 'Auf dem Handy sind die Tage Karten: Tag, Kilometer, Höhenmeter, Fahrzeit, Ankunft und der Ort der Nacht.',
  },
};
