// «Seen» Schritt 1 (Noah «1a 2b 3a 4b 5a und c» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): das Ziel «alle Seen» in Neuland und die Zeile auf Heute
export default {
  features: [
    { id: 'f.seenziel', group: 'after', title: 'Goal: all lakes', text: 'Neuland knows about 1000 named lakes, reservoirs and ponds of Switzerland: how many you have reached, which ones you only passed and where you were at the lake, the mountain lakes from 1500 m and which cantons still have the most open; on Today one quiet line shows the count.', href: '#/neuland?c=lakes', words: 'seen see seen-challenge ziel alle weiher stausee bergsee besucht vorbeigefahren gebadet gewesen kantone fortschritt neuland unbekannt noch nicht', moment: 'zurueck' },
  ],
  howto: { 'f.seenziel': ['Open Neuland and choose «Lakes»: the card «Goal: all lakes» stands above the list.', 'Read how many lakes you have reached and where most is missing.', 'Open a lake and tap «I was at the lake» when you were really there.'] },
  handbook: {
    'f.seenziel': {
      on: null,
      steps: ['Open Neuland and choose «Lakes»: the card «Goal: all lakes» stands above the list.', 'Read how many lakes you have reached and where most is missing.', 'Open a lake and tap «I was at the lake» when you were really there.'],
      example: 'Example: «84 of 396», 13 new this year, 22 of the mountain lakes from 1500 m.',
    },
  },
  home: { 'f.seenziel': '#/neuland?c=lakes' },
};
