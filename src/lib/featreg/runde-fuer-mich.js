// «Runde für mich» (Noah «1 alles jetzt, 2a 3a 4b 5a» 14.12.2026, Thread «Drei 100-km-Gravelrunden ab Zollikon planen»)
export default {
  features: [
    {
      id: 'f.rundefuermich',
      group: 'before',
      title: 'Round for me',
      text: 'The app builds up to three different rounds from home: you choose the length, how hilly and the day. Every card shows length, climb, the share of field and forest ways, the forest share (counted by itself, roughly), light and weather of the day and the places for a bite. «Plan as a trip» or «GPX for the Edge».',
      href: '#/trips/vorschlaege',
      words: 'runde für mich rund ab zuhause gravel schleife loop wald waldanteil routenvorschlag rundenbauer 100 km länge hügelig tag edge gpx überraschungsrunde einkehr licht wetter',
      moment: 'planen',
    },
  ],
  howto: { 'f.rundefuermich': ['Open Trips › Tour suggestions and tap «Round from home».', 'Choose length, hills and day, then tap «Build rounds».', 'Tap «Plan as a trip» or «GPX for the Edge» on a card.'] },
  handbook: {
    'f.rundefuermich': {
      on: 'Needs your home place (Weather › «Set your home place») and the internet; the bike router brouter.de is asked once per tap.',
      steps: ['Open Trips › Tour suggestions and tap «Round from home».', 'Choose length, hills and day, then tap «Build rounds».', 'Tap «Plan as a trip» or «GPX for the Edge» on a card.'],
      example: 'Example: 80 km, up to 1500 m, tomorrow: three rounds, card 2 has 71 % field and forest ways.',
    },
  },
  home: { 'f.rundefuermich': '#/trips/vorschlaege' },
};
