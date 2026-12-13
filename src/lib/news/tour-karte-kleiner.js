// Reparatur: die Tour-Karte mit Symbol war einige Pixel zu hoch (Handy-Dichte-Wächter)
export default {
  title: 'Trip cards a little smaller',
  lead: 'The symbol tile and the packing ring on the trip cards are a little smaller, so as many trips fit on the first screen as before.',
  points: [
    { text: 'The tile in front of a trip name and the ring for the packed share are smaller; the cards are as high as before', go: { href: '#/trips', where: 'On Trips, in the list of planned trips.' } },
  ],
  small: [],
  test: [
    'Open Trips on the phone: the planned trips have a small symbol before the name; with a packing list a small ring shows what is packed.',
    'A fully packed trip shows a filled ring with a tick.',
  ],
  since: [],
  ohneBild: 'A few pixels smaller on one page; see the pictures of the pull request.',
  de: {
    'Trip cards a little smaller': 'Tour-Karten etwas kleiner',
    'The symbol tile and the packing ring on the trip cards are a little smaller, so as many trips fit on the first screen as before.': 'Die Symbol-Kachel und der Pack-Ring auf den Tour-Karten sind etwas kleiner, so passen wie vorher gleich viele Touren auf den ersten Bildschirm.',
    'The tile in front of a trip name and the ring for the packed share are smaller; the cards are as high as before': 'Die Kachel vor dem Tournamen und der Ring für das Gepackte sind kleiner; die Karten sind so hoch wie vorher',
    'On Trips, in the list of planned trips.': 'Auf Touren, in der Liste der geplanten Touren.',
    'Open Trips on the phone: the planned trips have a small symbol before the name; with a packing list a small ring shows what is packed.': 'Öffne Touren am Handy: Die geplanten Touren haben ein kleines Symbol vor dem Namen; mit Packliste zeigt ein kleiner Ring, was gepackt ist.',
    'A fully packed trip shows a filled ring with a tick.': 'Eine fertig gepackte Tour zeigt einen gefüllten Ring mit Häkchen.',
  },
};
