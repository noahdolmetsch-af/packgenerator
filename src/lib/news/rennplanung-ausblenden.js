// «Punkte ausblenden und Stand sichtbar» (Noah 10.12.2026 «2a» und «3»): points of the race planning can be hidden, and the race names its planning
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Planning». The tab lives inside a race, so it cannot light up on the list of races.' };
export default {
  ohneBild: 'The tab «Planning» lives inside a single race, which the picture tool cannot open from the list of races.',
  title: 'Hide points of the race planning',
  lead: 'A point that does not fit a race can be hidden with its «…» menu, and the race row names how far the planning is.',
  points: [
    { text: 'Every point of the planning has a «…» menu with «Hide»: it leaves the list and the count «x of 21», «Undo» and the line «Hidden» under the list bring it back; nothing of it is deleted', go: WHERE },
    { text: 'The row «Your race» in Trips and Training and the card of the next race under Trips › Races › Coming say how far the planning is, for example «planning 12 of 21»', go: WHERE },
  ],
  test: [
    'Open a race under Trips › Races and the tab «Planning». Tap the «…» of a point, for example «Tracker», and «Hide»: the point is gone and the count says «of 20». Tap «Undo» in the message: it is back.',
    'Hide it again, then tap «Hidden (1)» under the list and «Show again». Tick off a point: the row «Your race» in Trips says «planning 1 of 20» after you leave the tab.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Planning». The tab lives inside a race, so it cannot light up on the list of races.': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Planung». Der Reiter liegt im Rennen, deshalb leuchtet er auf der Liste der Rennen nicht.',
    'The tab «Planning» lives inside a single race, which the picture tool cannot open from the list of races.': 'Der Reiter «Planung» liegt in einem einzelnen Rennen, das das Bilder-Werkzeug von der Liste der Rennen aus nicht öffnen kann.',
    'Hide points of the race planning': 'Punkte der Rennplanung ausblenden',
    'A point that does not fit a race can be hidden with its «…» menu, and the race row names how far the planning is.': 'Ein Punkt, der nicht zu einem Rennen passt, lässt sich mit seinem «…»-Menü ausblenden, und die Rennzeile nennt, wie weit die Planung ist.',
    'Every point of the planning has a «…» menu with «Hide»: it leaves the list and the count «x of 21», «Undo» and the line «Hidden» under the list bring it back; nothing of it is deleted': 'Jeder Punkt der Planung hat ein «…»-Menü mit «Ausblenden»: Er verschwindet aus der Liste und aus der Zählung «x von 21»; «Rückgängig» und die Zeile «Ausgeblendet» unter der Liste holen ihn zurück, gelöscht wird nichts',
    'The row «Your race» in Trips and Training and the card of the next race under Trips › Races › Coming say how far the planning is, for example «planning 12 of 21»': 'Die Zeile «Dein Rennen» in Touren und Training und die Karte des nächsten Rennens unter Touren › Rennen › Kommende nennen, wie weit die Planung ist, zum Beispiel «Planung 12 von 21»',
    'Open a race under Trips › Races and the tab «Planning». Tap the «…» of a point, for example «Tracker», and «Hide»: the point is gone and the count says «of 20». Tap «Undo» in the message: it is back.': 'Öffne ein Rennen unter Touren › Rennen und den Reiter «Planung». Tippe auf das «…» eines Punkts, zum Beispiel «Tracker», und auf «Ausblenden»: Der Punkt ist weg, und die Zählung sagt «von 20». Tippe in der Meldung auf «Rückgängig»: Er ist wieder da.',
    'Hide it again, then tap «Hidden (1)» under the list and «Show again». Tick off a point: the row «Your race» in Trips says «planning 1 of 20» after you leave the tab.': 'Blende ihn nochmal aus, tippe dann unter der Liste auf «Ausgeblendet (1)» und auf «Wieder zeigen». Hake einen Punkt ab: Die Zeile «Dein Rennen» in Touren sagt «Planung 1 von 20», wenn du den Reiter verlassen hast.',
  },
};
