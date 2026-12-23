// «Planen und Route ansehen» bei den Runden von zuhause (Noah 23.12.2026 «c Beides nacheinander», Gravel Schritt b2)
export default {
  title: 'See a round like a tour suggestion',
  lead: 'Every round from home has a new button: it plans the round as a trip and opens its route page, with the climbs, the ground from OpenStreetMap, the weather, the places to eat and the collections.',
  points: [
    { text: 'New button «Plan and see the route» on the card of a round: the round becomes a trip and its route opens like a tour suggestion', go: { href: '#/trips/vorschlaege', where: 'Tap «Round for me», build rounds, then «Plan and see the route».' } },
  ],
  small: [],
  test: ['Go to Trips › Tour suggestions and tap «Round for me» there, then build rounds.', 'On a round tap «Plan and see the route».', 'The route page opens with the key figures, the climbs and the ground from OpenStreetMap, as for a tour suggestion; «Undo» takes the trip away again.'],
  since: [],
  ohneBild: 'One more button on the card of a round and the route page that already exists; see the pictures of the pull request (390 and 1440 wide).',
  de: {
    'See a round like a tour suggestion': 'Eine Runde ansehen wie einen Tourenvorschlag',
    'Every round from home has a new button: it plans the round as a trip and opens its route page, with the climbs, the ground from OpenStreetMap, the weather, the places to eat and the collections.': 'Jede Runde von zuhause hat einen neuen Knopf: Er plant die Runde als Tour und öffnet ihre Routenseite, mit den Anstiegen, dem Belag aus OpenStreetMap, dem Wetter, den Orten zum Einkehren und den Sammlungen.',
    'New button «Plan and see the route» on the card of a round: the round becomes a trip and its route opens like a tour suggestion': 'Neuer Knopf «Planen und Route ansehen» auf der Karte einer Runde: die Runde wird zur Tour und ihre Route öffnet sich wie ein Tourenvorschlag',
    'Tap «Round for me», build rounds, then «Plan and see the route».': 'Tippe «Runde für mich», baue Runden, dann «Planen und Route ansehen».',
    'Go to Trips › Tour suggestions and tap «Round for me» there, then build rounds.': 'Gehe zu Touren › Tourenvorschläge, tippe dort «Runde für mich» und baue Runden.',
    'On a round tap «Plan and see the route».': 'Tippe bei einer Runde «Planen und Route ansehen».',
    'The route page opens with the key figures, the climbs and the ground from OpenStreetMap, as for a tour suggestion; «Undo» takes the trip away again.': 'Die Routenseite öffnet sich mit den Kennzahlen, den Anstiegen und dem Belag aus OpenStreetMap, wie bei einem Tourenvorschlag; «Rückgängig» nimmt die Tour wieder weg.',
  },
};
