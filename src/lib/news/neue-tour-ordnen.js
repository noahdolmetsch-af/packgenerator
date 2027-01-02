// «Neue Tour» ordnen (Noah «1a 2a 3a 4a 5a» 02.01.2027, Impeccable-Test «Neue Tour»): Name zuerst, eine Fussleiste, Vorlagen an einem Ort
export default {
  title: 'The «New trip» window is shorter',
  lead: 'Name, day and length come first; template, route and intent wait behind «Start faster».',
  points: [
    { text: 'Name, bike, day and length now come right after the sport; template, route and intent are one closed line «Start faster»', go: { href: '#/trips', where: 'Trips › «New trip».' } },
    { text: 'The footer is one row (Discard, the number of items, Create trip) and the packing list preview is a closed line', go: { href: '#/trips', where: 'Trips › «New trip», at the bottom of the window.' } },
    { text: 'A tap on an intent jumps to its questions and the second button says «Create with intent»; the template is chosen in one place and komoot stands once', go: { href: '#/trips', where: 'Trips › «New trip» › Start faster › What do you plan?' } },
  ],
  small: [],
  test: [
    'Open Trips › «New trip»: after the sport you see Name, Bike, When and How long without scrolling far.',
    'Tap «Start faster»: templates, route and intent open; tap an intent: the window jumps to its questions.',
    'Look at the bottom: Discard, the count and Create trip are in one row; tap «Your packing list» to see the items.',
  ],
  since: [],
  de: {
    'The «New trip» window is shorter': 'Das Fenster «Neue Tour» ist kürzer',
    'Name, day and length come first; template, route and intent wait behind «Start faster».': 'Name, Tag und Länge kommen zuerst; Vorlage, Route und Absicht warten hinter «Schneller starten».',
    'Name, bike, day and length now come right after the sport; template, route and intent are one closed line «Start faster»': 'Name, Velo, Tag und Länge stehen jetzt gleich nach der Sportart; Vorlage, Route und Absicht sind eine zugeklappte Zeile «Schneller starten»',
    'Trips › «New trip».': 'Touren › «Neue Tour».',
    'The footer is one row (Discard, the number of items, Create trip) and the packing list preview is a closed line': 'Die Fussleiste ist eine Zeile (Verwerfen, die Zahl der Teile, Tour erstellen) und die Vorschau der Packliste ist eine zugeklappte Zeile',
    'Trips › «New trip», at the bottom of the window.': 'Touren › «Neue Tour», unten im Fenster.',
    'A tap on an intent jumps to its questions and the second button says «Create with intent»; the template is chosen in one place and komoot stands once': 'Ein Tipp auf eine Absicht springt zu ihren Fragen und der zweite Knopf heisst «Mit Absicht erstellen»; die Vorlage wird an einer Stelle gewählt und komoot steht einmal',
    'Trips › «New trip» › Start faster › What do you plan?': 'Touren › «Neue Tour» › Schneller starten › Was hast du vor?',
    'Open Trips › «New trip»: after the sport you see Name, Bike, When and How long without scrolling far.': 'Öffne Touren › «Neue Tour»: Nach der Sportart siehst du Name, Velo, Wann und Wie lange, ohne weit zu scrollen.',
    'Tap «Start faster»: templates, route and intent open; tap an intent: the window jumps to its questions.': 'Tippe auf «Schneller starten»: Vorlagen, Route und Absicht öffnen sich; tippe eine Absicht an: Das Fenster springt zu ihren Fragen.',
    'Look at the bottom: Discard, the count and Create trip are in one row; tap «Your packing list» to see the items.': 'Schau nach unten: Verwerfen, die Zahl und Tour erstellen stehen in einer Zeile; tippe auf «Deine Packliste», um die Teile zu sehen.',
  },
};
