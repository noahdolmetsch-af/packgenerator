// «Was hat gefehlt?» nach dem Rennen (Noah 12.12.2026 «7»): the next race shows it again in the planning and on the packing list
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «After the race», card «What was missing?». The tab lives inside a race, so it cannot light up on the list of races.' };
export default {
  ohneBild: 'The tab «After the race» lives inside a single race, which the picture tool cannot open from the list of races.',
  title: 'What was missing in the race',
  lead: 'After a race you write down what was missing, and the next race reminds you in the planning and on the packing list.',
  points: [
    { text: 'The tab «After the race» has a card «What was missing?»: write what you missed and choose the point of the race planning it belongs to, for example Lights or Bottles', go: WHERE },
    { text: 'In your next race the planning says at that point «Missing last time: …», its window names the race, and the packing list has the line «Missing last time»', go: WHERE },
  ],
  test: [
    'Open an earlier race under Trips › Races, the tab «After the race». In the card «What was missing?» choose «Lights», write «spare light» and tap «Add».',
    'Open your next race, the tab «Planning»: the point «Lights» says «Missing last time: spare light». Tap it: the window names the earlier race. Open the packing list of the next race: the line «Missing last time» names it.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «After the race», card «What was missing?». The tab lives inside a race, so it cannot light up on the list of races.': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Nach dem Rennen», Karte «Was hat gefehlt?». Der Reiter liegt im Rennen, deshalb leuchtet er auf der Liste der Rennen nicht.',
    'The tab «After the race» lives inside a single race, which the picture tool cannot open from the list of races.': 'Der Reiter «Nach dem Rennen» liegt in einem einzelnen Rennen, das das Bilder-Werkzeug von der Liste der Rennen aus nicht öffnen kann.',
    'What was missing in the race': 'Was im Rennen gefehlt hat',
    'After a race you write down what was missing, and the next race reminds you in the planning and on the packing list.': 'Nach einem Rennen schreibst du auf, was gefehlt hat, und das nächste Rennen erinnert dich in der Planung und auf der Packliste.',
    'The tab «After the race» has a card «What was missing?»: write what you missed and choose the point of the race planning it belongs to, for example Lights or Bottles': 'Der Reiter «Nach dem Rennen» hat eine Karte «Was hat gefehlt?»: Schreibe, was du vermisst hast, und wähle den Punkt der Rennplanung, zu dem es gehört, zum Beispiel Lichter oder Flaschen',
    'In your next race the planning says at that point «Missing last time: …», its window names the race, and the packing list has the line «Missing last time»': 'In deinem nächsten Rennen steht in der Planung an diesem Punkt «Letztes Mal fehlte: …», sein Fenster nennt das Rennen, und die Packliste hat die Zeile «Letztes Mal gefehlt»',
    'Open an earlier race under Trips › Races, the tab «After the race». In the card «What was missing?» choose «Lights», write «spare light» and tap «Add».': 'Öffne ein früheres Rennen unter Touren › Rennen, den Reiter «Nach dem Rennen». Wähle in der Karte «Was hat gefehlt?» «Lichter», schreibe «Ersatzlicht» und tippe auf «Hinzufügen».',
    'Open your next race, the tab «Planning»: the point «Lights» says «Missing last time: spare light». Tap it: the window names the earlier race. Open the packing list of the next race: the line «Missing last time» names it.': 'Öffne dein nächstes Rennen, den Reiter «Planung»: Der Punkt «Lichter» sagt «Letztes Mal fehlte: Ersatzlicht». Tippe darauf: Das Fenster nennt das frühere Rennen. Öffne die Packliste des nächsten Rennens: Die Zeile «Letztes Mal gefehlt» nennt es.',
  },
};
