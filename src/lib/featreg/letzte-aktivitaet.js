// «Letzte Aktivität zuoberst auf Heute» (Noah 06.12.2026): die neuste Aktivität jeder Sportart als ruhige Karte, mit dem Weg zu allen Auswertungen und zur Liste
export default {
  features: [
    {
      id: 'f.lastactivity',
      group: 'active',
      title: 'Last activity on Today',
      text: 'Right under the greeting stands the newest thing you did, every sport (Strava, your Fitbit watch or a ticked sport): its name, when, time, distance, climb and heart rate, the time in your heart rate zones and the time before. One button opens every evaluation of that activity; «All activities» opens the list of everything you did.',
      href: '#/',
      words: 'letzte aktivitaet zuletzt training strava hochgeladen oben heute karte alle auswertungen alle aktivitaeten liste sportarten last activity newest',
      moment: 'zurueck',
    },
  ],
  howto: { 'f.lastactivity': ['Open Today: under the greeting stands the card «Last activity».', 'Tap «All evaluations» for heart rate over time, power, laps and more.', 'Tap «All activities» for the list of everything you did, every sport.'] },
  handbook: {
    'f.lastactivity': {
      on: 'Needs Strava, your Fitbit watch or a ticked sport',
      steps: ['Open Today: under the greeting stands the card «Last activity».', 'Tap «All evaluations» for heart rate over time, power, laps and more.', 'Tap «All activities» for the list of everything you did, every sport.'],
      example: 'Example: you rode 42 km yesterday evening; Today shows 1:42, 42 km, 680 m climbed and the zone with most time.',
    },
  },
  home: { 'f.lastactivity': '#/' },
};
