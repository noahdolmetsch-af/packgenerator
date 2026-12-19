// «Tour-Seite: Hauptsache zuerst» (Noah 24.11.2026 «1-5a», impeccable ganze App, Thread «Packen nach Taschen am Bike ausbauen»)
export default {
  title: 'Packing list first',
  lead: 'On the page of a tour the packing list now comes right after the head. The cards for the weather, the effort and the tip follow under it.',
  points: [
    { text: 'One row of chips (tasks, route, weather) and «All n» for every jump mark of the page; one line for the weather and the onion', go: { href: '#/pack' } },
    { text: 'The weather card, the guess for the effort and the tip stand under the list; on a phone the weight and the bike with its bags come before the route', go: { href: '#/pack' } },
  ],
  test: ['Open the packing list of a tour on a phone: the title, one row of chips and the line with the weather come first, then «Ready to go?» and «Packing list».', 'Tap «All n»: the window lists every part of the page; a tap on «Packing list» or «Weather» goes there.', 'Tap the line with the weather: the card with the conditions and the onion opens below the list.'],
  de: {
    'Packing list first': 'Packliste zuerst',
    'On the page of a tour the packing list now comes right after the head. The cards for the weather, the effort and the tip follow under it.': 'Auf der Seite einer Tour steht die Packliste jetzt gleich nach dem Kopf. Die Karten für Wetter, Anstrengung und Tipp folgen darunter.',
    'One row of chips (tasks, route, weather) and «All n» for every jump mark of the page; one line for the weather and the onion': 'Eine Chip-Reihe (Aufgaben, Strecke, Wetter) und «Alle n» für alle Sprungmarken der Seite; eine Zeile für Wetter und Zwiebel',
    'The weather card, the guess for the effort and the tip stand under the list; on a phone the weight and the bike with its bags come before the route': 'Die Wetter-Karte, die Schätzung der Anstrengung und der Tipp stehen unter der Liste; am Handy kommen Gewicht und Velo mit Taschen vor der Strecke',
    'Open the packing list of a tour on a phone: the title, one row of chips and the line with the weather come first, then «Ready to go?» and «Packing list».': 'Öffne am Handy die Packliste einer Tour: zuerst kommen der Titel, eine Chip-Reihe und die Zeile mit dem Wetter, dann «Bereit zur Abfahrt?» und «Packliste».',
    'Tap «All n»: the window lists every part of the page; a tap on «Packing list» or «Weather» goes there.': 'Tippe auf «Alle n»: das Fenster nennt jeden Teil der Seite; ein Tipp auf «Packliste» oder «Wetter» führt dorthin.',
    'Tap the line with the weather: the card with the conditions and the onion opens below the list.': 'Tippe auf die Zeile mit dem Wetter: unter der Liste steht die Karte mit den Bedingungen und der Zwiebel.',
  },
};
