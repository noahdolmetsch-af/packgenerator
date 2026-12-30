// «La Gloria live durchgeklickt» (Noah 29.12.2026 «löse alle probleme», Thread «La-Gloria-Rennplanung live durchklicken»): Paket 2, Startzeit und Licht auf der Tour-Seite eines Rennens.
export default {
  title: 'The tour page of a race starts when the race starts',
  lead: 'The weather of a race rides from the start time of its plan, and a day that is too long to plan no longer counts the light.',
  points: [
    {
      text: 'The weather on the tour page of a race rides from the start time of the plan (06:00), not from 08:00 or 09:00; the line «Best start» is left out, a race has its start',
      go: { href: '#/pack' },
    },
    {
      text: 'The light of a day that is too long to plan (over 16 hours) is no longer counted («13 h dark, not enough»)',
      go: { href: '#/pack' },
    },
  ],
  small: [],
  test: [
    'Open a race tour (Packing list of a race) and look at «Weather per riding day»: the note says «Each day starts at 06:00», the time of Strategy › Start in the morning.',
    'Change «Start in the morning» in the Strategy of the race to 07:00 and open the tour page again: the note says 07:00.',
  ],
  since: [],
  de: {
    'The tour page of a race starts when the race starts': 'Die Tour-Seite eines Rennens beginnt, wenn das Rennen beginnt',
    'The weather of a race rides from the start time of its plan, and a day that is too long to plan no longer counts the light.': 'Das Wetter eines Rennens fährt ab der Startzeit seines Plans, und ein Tag, der zu lang zum Planen ist, zählt das Licht nicht mehr.',
    'The weather on the tour page of a race rides from the start time of the plan (06:00), not from 08:00 or 09:00; the line «Best start» is left out, a race has its start': 'Das Wetter auf der Tour-Seite eines Rennens fährt ab der Startzeit des Plans (06:00), nicht ab 08:00 oder 09:00; die Zeile «Bester Start» entfällt, ein Rennen hat seinen Start',
    'The light of a day that is too long to plan (over 16 hours) is no longer counted («13 h dark, not enough»)': 'Das Licht eines Tages, der zu lang zum Planen ist (über 16 Stunden), wird nicht mehr gezählt («13 h dunkel, reicht nicht»)',
    'Open a race tour (Packing list of a race) and look at «Weather per riding day»: the note says «Each day starts at 06:00», the time of Strategy › Start in the morning.': 'Die Tour eines Rennens öffnen (Packliste des Rennens) und «Wetter pro Fahrtag» ansehen: Die Notiz sagt «Jeder Tag startet um 06:00», die Zeit aus Strategie › Start am Morgen.',
    'Change «Start in the morning» in the Strategy of the race to 07:00 and open the tour page again: the note says 07:00.': 'In der Strategie des Rennens «Start am Morgen» auf 07:00 stellen und die Tour-Seite wieder öffnen: Die Notiz sagt 07:00.',
  },
};
