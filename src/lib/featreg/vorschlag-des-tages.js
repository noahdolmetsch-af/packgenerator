// «Vorschlag des Tages» (Noah «1-5a» 02.01.2027, Paket C der Skizze «Tourenplanung: der ideale Ablauf»): eine ruhige Karte auf Heute, solange keine Tour geplant ist
export default {
  features: [
    { id: 'f.vorschlagtag', group: 'before', title: 'Suggestion of the day', text: 'While no tour is planned, Today shows one calm card with the idea that fits today best, by weather, free time and your body: a dream, a trip tip, a new municipality or a round from home. «Plan it» opens the planning; «Not today» puts the card away until tomorrow. On a rest day it stays away.', href: '#/', words: 'vorschlag des tages idee heute passt traum der woche gemeinden planen wetter freie zeit form ruhetag keine tour geplant nicht jetzt', moment: 'planen' },
  ],
  howto: { 'f.vorschlagtag': ['Open Today while no tour is planned.', 'Read the card «Suggestion of the day»: the idea and why it fits.', 'Tap «Plan it»: the planner opens with name and day filled in.'] },
  handbook: {
    'f.vorschlagtag': {
      on: 'Needs a dream with a trigger or date (Touren › Träume), the municipalities goal of Neuland or a home place (Ich).',
      steps: ['Open Today while no tour is planned: the card stands under the first cards.', 'Read the idea and why it fits; a tap on the text opens its page.', 'Tap «Plan it», or «Not today» to put the card away until tomorrow.'],
      example: 'Example: «Your dream «Fog sea ride» fits today», free 13:00–19:00, your numbers in your usual range.',
    },
  },
  home: { 'f.vorschlagtag': '#/' },
};
