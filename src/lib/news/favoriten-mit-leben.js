// «Favoriten mit Leben» (Noah 27.11.2026 «1, 2, 3, 4», Punkt 1, Thread «Lieblingsinhalte besser sichtbar machen»)
export default {
  title: 'Favourites with live numbers',
  lead: 'A favourite card on Today now says how things stand: how far packing is, or how far the chain is from its next care.',
  points: [
    { text: 'Tap the star at the title of the packing day or of a bike in Bike care: its card on Today shows «12 of 20 packed» or «Chain in 80 km»', go: { href: '#/', steps: [{ sel: '[data-pins-tile]' }] } },
  ],
  small: [{ box: 'new', text: 'The cards of the packing page and of a bike wear the backpack or the bike symbol' }],
  test: ['Open the packing day of a trip with a list, tap the star at its title, then open Today.', 'The favourite card shows how many parts are packed, for example «3 of 18 packed». A bike page you starred shows the kilometres to the next chain care.'],
  since: [],
  de: {
    'Favourites with live numbers': 'Favoriten mit Zahlen von heute',
    'A favourite card on Today now says how things stand: how far packing is, or how far the chain is from its next care.': 'Eine Favoriten-Karte auf Heute sagt jetzt, wie es steht: wie weit das Packen ist oder wie weit die Kette von der nächsten Pflege entfernt ist.',
    'Tap the star at the title of the packing day or of a bike in Bike care: its card on Today shows «12 of 20 packed» or «Chain in 80 km»': 'Tippe auf den Stern am Titel des Packtags oder eines Velos in der Velopflege: Seine Karte auf Heute zeigt «12 von 20 gepackt» oder «Kette in 80 km»',
    'The cards of the packing page and of a bike wear the backpack or the bike symbol': 'Die Karten der Packseite und eines Velos tragen das Rucksack- oder das Velo-Symbol',
    'Open the packing day of a trip with a list, tap the star at its title, then open Today.': 'Öffne den Packtag einer Tour mit Liste, tippe auf den Stern an seinem Titel und öffne dann Heute.',
    'The favourite card shows how many parts are packed, for example «3 of 18 packed». A bike page you starred shows the kilometres to the next chain care.': 'Die Favoriten-Karte zeigt, wie viele Teile gepackt sind, zum Beispiel «3 von 18 gepackt». Eine Velo-Seite mit Stern zeigt die Kilometer bis zur nächsten Kettenpflege.',
  },
};
