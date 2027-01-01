// «Mein Jahr» (Noah «1-5a» 01.01.2027, Idee a): die Seite #/flow/jahr mit dem Rückblick auf das Velo-Jahr und drei Ziel-Vorschlägen
export default {
  features: [
    { id: 'f.meinjahr', group: 'data', title: 'My year|jahr', text: 'Your bike year on one page: kilometres, metres climbed, riding time and rides with the year before beside them, the months as bars, the longest ride and the one with the most climbing, and a card each for your Sports year and the summit book of the year. At the end, up to three offers for the goals of the next year (bike km, metres climbed, a least number of km in every summer month), each with «Take over»: it is saved as a year goal in Aktiv › Goals, and only when you tap. Nothing is counted again, the numbers are the ones of the year goals.', href: '#/flow/jahr', words: 'mein jahr rueckblick velo kilometer hoehenmeter fahrzeit fahrten monat staerkster laengste fahrt jahresziel jahresziele uebernehmen vorschlag vorjahr sommer luecke sportjahr gipfelbuch my year look back year goals take over summer gap', moment: 'koerper' },
  ],
  howto: { 'f.meinjahr': ['Open Auswerten › Reached › My year.', 'Read the numbers and the months; pick another year with the chips.', 'At the end tap «Take over» on an offer to make it a year goal.'] },
  handbook: {
    'f.meinjahr': {
      on: 'Needs Strava rides or your own rides',
      steps: ['Open Auswerten › Reached › My year.', 'Read the numbers and the months; pick another year with the chips.', 'At the end tap «Take over» on an offer to make it a year goal.'],
      example: 'Example: «Bike: 6’000 km» with «2026: 5’565 km»; «Take over» puts it into Aktiv › Goals.',
    },
  },
  home: { 'f.meinjahr': '#/flow/jahr' },
};
