// «Gipfelbuch als Sammelalbum», Paket 2 (Noah «3a» 19.12.2026, thread «Gipfelbuch zum Sammelalbum ausbauen»)
export default {
  title: 'The weather of every summit day',
  lead: 'The summit book now fetches the weather of each visit by itself: sky, temperature, rain and wind.',
  points: [
    { text: 'Each card in the album shows the weather symbol and the temperature of the day', go: { href: '#/flow/gipfelbuch?view=album', where: 'The cards of the album; the symbol sits on the picture, top left.' } },
    { text: 'The page of a place shows sky, temperature, rain and wind for every visit', go: { href: '#/flow/gipfelbuch?view=list', where: 'Tap a place; the weather stands under the day of each visit.' } },
    { text: 'Old visits get their weather too, a few at a time whenever the book is open', go: null },
  ],
  test: [
    'Open Auswerten › Erreicht › Gipfelbuch while online: after a moment the cards show a weather symbol.',
    'Tap a card: under each visit stand the sky, the temperatures, the rain and the wind of that day.',
    'Enter a place by hand: its card gets the weather of that day a moment later.',
  ],
  since: [],
  de: {
    'The weather of every summit day': 'Das Wetter jedes Gipfeltags',
    'The summit book now fetches the weather of each visit by itself: sky, temperature, rain and wind.': 'Das Gipfelbuch holt jetzt das Wetter jedes Besuchs selbst: Himmel, Temperatur, Regen und Wind.',
    'Each card in the album shows the weather symbol and the temperature of the day': 'Jede Karte im Album zeigt das Wettersymbol und die Temperatur des Tages',
    'The cards of the album; the symbol sits on the picture, top left.': 'Die Karten des Albums; das Symbol sitzt oben links auf dem Bild.',
    'The page of a place shows sky, temperature, rain and wind for every visit': 'Die Seite eines Orts zeigt Himmel, Temperatur, Regen und Wind zu jedem Besuch',
    'Tap a place; the weather stands under the day of each visit.': 'Tippe auf einen Ort; das Wetter steht unter dem Tag jedes Besuchs.',
    'Old visits get their weather too, a few at a time whenever the book is open': 'Auch alte Besuche bekommen ihr Wetter, ein paar auf einmal, wann immer das Buch offen ist',
    'Open Auswerten › Erreicht › Gipfelbuch while online: after a moment the cards show a weather symbol.': 'Öffne Auswerten › Erreicht › Gipfelbuch mit Internet: nach einem Moment zeigen die Karten ein Wettersymbol.',
    'Tap a card: under each visit stand the sky, the temperatures, the rain and the wind of that day.': 'Tippe auf eine Karte: unter jedem Besuch stehen Himmel, Temperaturen, Regen und Wind jenes Tages.',
    'Enter a place by hand: its card gets the weather of that day a moment later.': 'Trag einen Ort von Hand ein: seine Karte bekommt einen Moment später das Wetter jenes Tages.',
  },
};
