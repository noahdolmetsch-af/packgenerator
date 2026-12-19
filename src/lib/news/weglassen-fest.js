// «Weglassen» bei einer gefahrenen Tour (Noah 18.12.2026): kein Teil bleibt mehr stehen, obwohl die App «weggelassen» sagt
export default {
  title: 'Leaving a piece off tells the truth',
  lead: 'On a tour you have already ridden, «On me» is only for reading and offers «Reopen» to change it.',
  points: [
    { text: 'On a ridden tour the pieces under «On me» can no longer be swapped or left off by mistake; «Reopen» changes the list again', go: { href: '#/pack', where: 'Packing list of a tour that is completed or rated, card «On me».' } },
  ],
  small: [{ box: 'new', text: 'On a planned tour «Leave it off» still takes the piece off the list' }],
  test: [
    'Open the packing list of a tour you have already ridden: the card «On me» shows the pieces without «a tap swaps».',
    'Tap «Reopen» under the card: the list can be changed again, and «Leave it off» takes a piece off the list.',
  ],
  since: [],
  de: {
    'Leaving a piece off tells the truth': 'Weglassen sagt die Wahrheit',
    'On a tour you have already ridden, «On me» is only for reading and offers «Reopen» to change it.': 'Bei einer schon gefahrenen Tour ist «Am Körper» nur zum Lesen; «Wieder öffnen» macht sie wieder änderbar.',
    'On a ridden tour the pieces under «On me» can no longer be swapped or left off by mistake; «Reopen» changes the list again': 'Bei einer gefahrenen Tour lassen sich die Teile unter «Am Körper» nicht mehr aus Versehen tauschen oder weglassen; «Wieder öffnen» macht die Liste wieder änderbar',
    'Packing list of a tour that is completed or rated, card «On me».': 'Packliste einer abgeschlossenen oder bewerteten Tour, Karte «Am Körper».',
    'On a planned tour «Leave it off» still takes the piece off the list': 'Bei einer geplanten Tour nimmt «Weglassen» das Teil weiterhin von der Liste',
    'Open the packing list of a tour you have already ridden: the card «On me» shows the pieces without «a tap swaps».': 'Öffne die Packliste einer schon gefahrenen Tour: Die Karte «Am Körper» zeigt die Teile ohne «Tippen tauscht».',
    'Tap «Reopen» under the card: the list can be changed again, and «Leave it off» takes a piece off the list.': 'Tippe unter der Karte auf «Wieder öffnen»: Die Liste lässt sich wieder ändern, und «Weglassen» nimmt ein Teil von der Liste.',
  },
};
