// «Flug über die Tour» (Noah 21.12.2026 «Flyover für geplante Skitouren», «auch für alle anderen Touren», «1b 2a 3c 4a»): die Kamera fliegt der Linie einer Tour entlang
export default {
  features: [
    { id: 'f.flug', group: 'before', title: 'Fly over a route', text: 'A 3D flight along the line of a tour, planned or done, ski, mountain bike or any other: the camera flies over the real terrain, you see the route before you go or look back at it. A ski tour flies up and comes back down. The line is coloured by steepness (a number of a model, never a rating). The picture is the map or the aerial photo of swisstopo, and it needs the internet.', href: '#/trips', words: 'flug flyover überfliegen drohne 3d gelände route linie kamera abfahrt aufstieg steilheit ansehen vorstellen luftbild karte skitour mtb', moment: 'planen' },
  ],
  howto: { 'f.flug': ['Open a tour or a ski route with a line and tap «Fly over the route».', 'The camera flies along the line; slider, speed and «Pause» are yours.', 'Switch between map and aerial photo; the legend names the colours.'] },
  handbook: {
    'f.flug': {
      on: 'Works for any tour that has a line (GPX, suggestion or ridden track), with internet',
      steps: ['Open a tour or a ski route with a line and tap «Fly over the route».', 'The camera flies along the line; slider, speed and «Pause» are yours.', 'Switch between map and aerial photo; the legend names the colours.'],
      example: 'Example: before a ski tour you fly up to the summit and back down the same line, and see where it gets steep.',
    },
  },
  home: { 'f.flug': '#/trips' },
};
