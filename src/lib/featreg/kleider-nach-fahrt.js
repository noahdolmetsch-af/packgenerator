// «Was hattest du an?» (Noah «1-5a» 01.01.2027): nach einer Fahrt die Kleider aus dem Kleiderschrank festhalten
export default {
  features: [
    { id: 'f.kleidernachfahrt', group: 'active', title: 'What did you wear?', text: 'After a ride, note what you wore: the clothes come from your wardrobe, one tap swaps a piece, what stayed in the bag can be «not used», and what you missed is one tap too. The wardrobe then says on how many trips a piece was along.', href: '#/flow/alle', words: 'kleider angehabt getragen anziehen vermisst handschuhe sonnenbrille nicht gebraucht fahrt tour kleiderschrank wear clothes worn missed', moment: 'zurueck' },
  ],
  howto: { 'f.kleidernachfahrt': ['Open Training › Activities and tap a bike ride.', 'Tap «What did you wear?» at the end of the page and check the suggestion or swap a piece.', 'Under «What did you miss?» tap a piece of your wardrobe that was not along.'] },
  handbook: {
    'f.kleidernachfahrt': {
      on: 'Needs clothes in your wardrobe',
      steps: ['Open Training › Activities and tap a bike ride.', 'Tap «What did you wear?» at the end of the page and check the suggestion or swap a piece.', 'Under «What did you miss?» tap a piece of your wardrobe that was not along.'],
      example: 'Example: you missed your sunglasses: tap «Sunglasses» under «What did you miss?» and the app remembers.',
    },
  },
  home: { 'f.kleidernachfahrt': '#/tour/t%3A:trip?kleider=1' },
  // the card sits in the part «Gepäck» of a ridden tour (3 screens down on a phone): «when» says so in the catalogue (know/wann.js)
  gaps: { 'f.kleidernachfahrt': 'when' },
};
