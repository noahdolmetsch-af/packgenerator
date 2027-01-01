// «Fenster der Woche» (Noah «1-5a» 01.01.2027, Idee C): eine zugeklappte Zeile auf Heute, die Noah selbst öffnet
export default {
  features: [
    { id: 'f.fensterwoche', group: 'before', title: 'Window of the week', text: 'One closed line on Today, under the first cards of the day: the best day of the next seven for a longer ride. Open it and see the weather, what your numbers say about you, the week plan and a round from home; one tap makes the tour on that day and the packing list. «Another day» shows the next day that fits, «Not this week» puts the line away until Monday. Nothing is sent and nothing is created without your tap.', href: '#/', words: 'fenster der woche bestes wetter tag fahrt runde ab zuhause packliste tour anlegen wochenende samstag sonntag trocken erholt wochenplan vorschlag nicht diese woche', moment: 'planen' },
  ],
  howto: { 'f.fensterwoche': ['Open Today and tap the line «Window of the week».', 'Read the four lines: weather, you, week and round.', 'Tap «Create tour and packing list»: the tour is made and the list opens.'] },
  handbook: {
    'f.fensterwoche': {
      on: 'Needs a home place and a bike; better with Strava or your Fitbit watch and a week plan.',
      steps: ['Open Today and tap «Window of the week» under the first cards of the day.', 'Read weather, you, week plan and round; «Another day» shows the next day that fits.', 'Tap «Create tour and packing list»: the tour is made and the list opens.'],
      example: 'Example: «Saturday is your window»: dry, 4 to 8 °C, plan free, a round of 62 km; one tap makes tour and list.',
    },
  },
  home: { 'f.fensterwoche': '#/' },
};
