// «Velo-Karte und Tour-Karte mit Symbolen» (Noah «1-5a» 13.12.2026, Ideen 3 und 4)
export default {
  title: 'Bike cards and trip cards with symbols',
  lead: 'Each bike card shows its own bike and says at a glance how chain, tyres and brakes stand. Each planned trip has a symbol, a ring for what is packed and the weather.',
  points: [
    { text: 'The bike card draws a road bike, gravel bike, hardtail or full suspension, and three small chips say chain, tyres and brakes: in order, soon or due', go: { href: '#/bikes', where: 'On Bikes, on every bike card.' } },
    { text: 'A planned trip has a symbol before its name, a small ring for the packed share and the forecast temperature in its plan line', go: { href: '#/trips', where: 'On Trips, in the list of planned trips.' } },
  ],
  small: [],
  test: [
    'Open Bikes: a road bike looks different from a gravel bike and a mountain bike, and each card shows chips for chain, tyres and brakes.',
    'A chip with a word «due» or «soon» is a part that wants care; tap it to land in the care list of that bike.',
    'Open Trips: every planned trip has a symbol before its name; a trip with a packing list has a ring that fills as you pack.',
  ],
  since: [],
  ohneBild: 'Both cards are small changes on two pages; see the pictures of the pull request (390 and 1440 wide).',
  de: {
    'Bike cards and trip cards with symbols': 'Velo- und Tour-Karten mit Symbolen',
    'Each bike card shows its own bike and says at a glance how chain, tyres and brakes stand. Each planned trip has a symbol, a ring for what is packed and the weather.': 'Jede Velo-Karte zeigt ihr eigenes Velo und sagt auf einen Blick, wie Kette, Reifen und Bremsen stehen. Jede geplante Tour hat ein Symbol, einen Ring für das Gepackte und das Wetter.',
    'The bike card draws a road bike, gravel bike, hardtail or full suspension, and three small chips say chain, tyres and brakes: in order, soon or due': 'Die Velo-Karte zeichnet ein Rennrad, Gravelbike, Hardtail oder Fully, und drei kleine Chips sagen zu Kette, Reifen und Bremsen: in Ordnung, bald oder fällig',
    'On Bikes, on every bike card.': 'Auf Velos, bei jeder Velo-Karte.',
    'A planned trip has a symbol before its name, a small ring for the packed share and the forecast temperature in its plan line': 'Eine geplante Tour hat ein Symbol vor dem Namen, einen kleinen Ring für den gepackten Anteil und die Temperatur der Vorhersage in der Planzeile',
    'On Trips, in the list of planned trips.': 'Auf Touren, in der Liste der geplanten Touren.',
    'Open Bikes: a road bike looks different from a gravel bike and a mountain bike, and each card shows chips for chain, tyres and brakes.': 'Öffne Velos: Ein Rennrad sieht anders aus als ein Gravelbike und ein Mountainbike, und jede Karte zeigt Chips für Kette, Reifen und Bremsen.',
    'A chip with a word «due» or «soon» is a part that wants care; tap it to land in the care list of that bike.': 'Ein Chip mit dem Wort «fällig» oder «bald» ist ein Teil, das Pflege will; tippe ihn an und du landest in der Pflegeliste dieses Velos.',
    'Open Trips: every planned trip has a symbol before its name; a trip with a packing list has a ring that fills as you pack.': 'Öffne Touren: Jede geplante Tour hat ein Symbol vor dem Namen; eine Tour mit Packliste hat einen Ring, der sich beim Packen füllt.',
  },
};
