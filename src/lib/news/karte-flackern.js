// «Karte flackert» (Noah 30.11.2026, Thread «Mehr schwere MTB-Touren»): die Hover-Karte der Tourenkarte lag auf ihrem Punkt und flackerte.
export default {
  title: 'Tour map: the card no longer flickers',
  lead: 'The card with the numbers of a tour stays calm when you move the mouse over a dot, and you can open the tour again.',
  points: [
    { text: 'On the map of the tour suggestions the card of a dot no longer covers the dot and no longer flickers, so a click opens the tour again', go: { href: '#/trips/vorschlaege', steps: [{ sel: '[data-vs-view="map"]' }], where: 'Trips › Dreams › Tour suggestions › Map.' } },
  ],
  test: ['Open Tour suggestions, tap «Map» and move the mouse slowly over a dot: the card stays still next to the dot.', 'Move the mouse onto the card and click «Open the tour»: the tour opens.'],
  since: [],
  de: {
    'Tour map: the card no longer flickers': 'Tourenkarte: Die Karte flackert nicht mehr',
    'The card with the numbers of a tour stays calm when you move the mouse over a dot, and you can open the tour again.': 'Die Karte mit den Zahlen einer Tour bleibt ruhig, wenn du mit der Maus über einen Punkt fährst, und du kannst die Tour wieder öffnen.',
    'On the map of the tour suggestions the card of a dot no longer covers the dot and no longer flickers, so a click opens the tour again': 'Auf der Karte der Tourenvorschläge liegt die Karte eines Punktes nicht mehr auf dem Punkt und flackert nicht mehr, ein Klick öffnet die Tour wieder',
    'Trips › Dreams › Tour suggestions › Map.': 'Touren › Träume › Tourenvorschläge › Karte.',
    'Open Tour suggestions, tap «Map» and move the mouse slowly over a dot: the card stays still next to the dot.': 'Öffne die Tourenvorschläge, tippe auf «Karte» und fahre langsam mit der Maus über einen Punkt: Die Karte bleibt ruhig neben dem Punkt stehen.',
    'Move the mouse onto the card and click «Open the tour»: the tour opens.': 'Fahre mit der Maus auf die Karte und klicke «Tour öffnen»: Die Tour öffnet sich.',
  },
};
