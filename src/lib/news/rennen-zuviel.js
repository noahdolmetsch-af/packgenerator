// «Was war zu viel?» nach dem Rennen (Noah 13.12.2026 «a»): the next race shows it again in the planning and on the packing list
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «After the race», card «What was too much?». The tab lives inside a race, so it cannot light up on the list of races.' };
export default {
  ohneBild: 'The tab «After the race» lives inside a single race, which the picture tool cannot open from the list of races.',
  title: 'What was too much in the race',
  lead: 'After a race you write down what you carried but did not need, and the next race reminds you to leave it at home.',
  points: [
    { text: 'The tab «After the race» has a second card «What was too much?»: write what you did not need and choose the point of the race planning it belongs to, for example Rain or Bottles', go: WHERE },
    { text: 'In your next race the planning says at that point «Too much last time: …», its window names the race, and the packing list has the line «Too much last time» with «Leave it at home?»', go: WHERE },
  ],
  test: [
    'Open an earlier race under Trips › Races, the tab «After the race». In the card «What was too much?» choose «Lights», write «second lamp» and tap «Add».',
    'Open your next race, the tab «Planning»: the point «Lights» says «Too much last time: second lamp». Tap it: the window names the earlier race. Open the packing list of the next race: the line «Too much last time» names it.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «After the race», card «What was too much?». The tab lives inside a race, so it cannot light up on the list of races.': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Nach dem Rennen», Karte «Was war zu viel?». Der Reiter liegt im Rennen, deshalb leuchtet er auf der Liste der Rennen nicht.',
    'The tab «After the race» lives inside a single race, which the picture tool cannot open from the list of races.': 'Der Reiter «Nach dem Rennen» liegt in einem einzelnen Rennen, das das Bilder-Werkzeug von der Liste der Rennen aus nicht öffnen kann.',
    'What was too much in the race': 'Was im Rennen zu viel war',
    'After a race you write down what you carried but did not need, and the next race reminds you to leave it at home.': 'Nach einem Rennen schreibst du auf, was du mitgenommen, aber nicht gebraucht hast, und das nächste Rennen erinnert dich, es zu Hause zu lassen.',
    'The tab «After the race» has a second card «What was too much?»: write what you did not need and choose the point of the race planning it belongs to, for example Rain or Bottles': 'Der Reiter «Nach dem Rennen» hat eine zweite Karte «Was war zu viel?»: Schreibe, was du nicht gebraucht hast, und wähle den Punkt der Rennplanung, zu dem es gehört, zum Beispiel Regen oder Flaschen',
    'In your next race the planning says at that point «Too much last time: …», its window names the race, and the packing list has the line «Too much last time» with «Leave it at home?»': 'In deinem nächsten Rennen steht in der Planung an diesem Punkt «Letztes Mal zu viel: …», sein Fenster nennt das Rennen, und die Packliste hat die Zeile «Letztes Mal zu viel» mit «Zu Hause lassen?»',
    'Open an earlier race under Trips › Races, the tab «After the race». In the card «What was too much?» choose «Lights», write «second lamp» and tap «Add».': 'Öffne ein früheres Rennen unter Touren › Rennen, den Reiter «Nach dem Rennen». Wähle in der Karte «Was war zu viel?» «Lichter», schreibe «Zweitlampe» und tippe auf «Hinzufügen».',
    'Open your next race, the tab «Planning»: the point «Lights» says «Too much last time: second lamp». Tap it: the window names the earlier race. Open the packing list of the next race: the line «Too much last time» names it.': 'Öffne dein nächstes Rennen, den Reiter «Planung»: Der Punkt «Lichter» sagt «Letztes Mal zu viel: Zweitlampe». Tippe darauf: Das Fenster nennt das frühere Rennen. Öffne die Packliste des nächsten Rennens: Die Zeile «Letztes Mal zu viel» nennt es.',
  },
};
