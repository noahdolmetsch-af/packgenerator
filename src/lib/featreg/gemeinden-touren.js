// «Gemeinden abhaken» Paket 2 (Noah 27.11.2026 «1a 2b 3a 4a 5a»): Touren › Träume › Neue Gemeinden
export default {
  features: [
    { id: 'f.gemeindentouren', group: 'before', title: 'New municipalities', text: 'The tours of the tour suggestions, ranked by how many municipalities on their line you have not been in yet. Choose half a day, a whole day or a weekend; each card names start and end, round trip or one way, time, kilometres, climb, the new municipalities and the journey (a rough guess from home). A tap opens the tour. «A round planned for you» picks open municipalities around home for your sport (mountain bike, gravel, road bike) and asks the bike router once for the real way. «Show the timetable» on a tour asks the free timetable once for the next trains there and back.', href: '#/trips/gemeinden', words: 'neue gemeinden runde planen router rennvelo gravel touren abhaken ziel alle gemeinden halber tag ganzer tag wochenende mountainbike neuland weisse flecken anreise municipalities tick off new ground', moment: 'planen' },
  ],
  howto: { 'f.gemeindentouren': ['Open Trips › Dreams › New municipalities.', 'Choose half a day, a whole day or a weekend.', 'Open the tour with the most new municipalities and keep it as a dream.'] },
  handbook: {
    'f.gemeindentouren': {
      on: null,
      steps: ['Open Trips › Dreams › New municipalities.', 'Choose half a day, a whole day or a weekend.', 'Open the tour with the most new municipalities and keep it as a dream.'],
      example: 'Example: «Rorschach → Trogen» brings 8 new municipalities, a ride of about 2 hours.',
    },
  },
  home: { 'f.gemeindentouren': '#/trips/gemeinden' },
};
