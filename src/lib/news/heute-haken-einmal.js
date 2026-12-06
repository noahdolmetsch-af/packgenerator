// Every tick stands once on Heute, «Your yesterday» only with values (Noah 05.12.2026 «1-5a», impeccable test of Heute)
export default {
  title: 'Every tick once on Today',
  lead: 'On Today every tick of «Tick off today» stands in one place only, and «Your yesterday» shows only what was measured.',
  points: [
    {
      text: 'A tick in «Tick off today» has no second row, choice or list item any more; the week circles are in the window of a long press',
      go: { href: '#/', where: 'Press a field of the block «Tick off today» for a long time (right click on a computer): the last 7 days stand on top.' },
    },
    {
      text: '«Your yesterday» shows only the numbers with a value, and one line when nothing was measured',
      go: { href: '#/', where: 'Shows in the morning under the greeting on Today.' },
    },
  ],
  test: [
    'Open Today: «Friends», «Gym» or «Cold water» stand in the block «Tick off today» only, not again as an own row, under «Swim or sauna today?» or in «What does me good».',
    'Press a field of the block for a long time (right click on a computer): the window shows the circles of the last 7 days on top.',
  ],
  since: [],
  de: {
    'Every tick once on Today': 'Jeder Haken nur einmal auf Heute',
    'On Today every tick of «Tick off today» stands in one place only, and «Your yesterday» shows only what was measured.': 'Auf Heute steht jeder Haken aus «Heute abhaken» nur an einer Stelle, und «Dein Gestern» zeigt nur, was gemessen wurde.',
    'A tick in «Tick off today» has no second row, choice or list item any more; the week circles are in the window of a long press': 'Ein Haken aus «Heute abhaken» hat keine zweite Zeile, Wahl oder Listenzeile mehr; die Wochenkreise stehen im Fenster beim langen Druck',
    'Press a field of the block «Tick off today» for a long time (right click on a computer): the last 7 days stand on top.': 'Drücke eine Kachel im Block «Heute abhaken» lange (am Computer Rechtsklick): oben stehen die letzten 7 Tage.',
    '«Your yesterday» shows only the numbers with a value, and one line when nothing was measured': '«Dein Gestern» zeigt nur die Zahlen mit Wert und eine Zeile, wenn nichts gemessen wurde',
    'Shows in the morning under the greeting on Today.': 'Steht am Morgen unter dem Gruss auf Heute.',
    'Open Today: «Friends», «Gym» or «Cold water» stand in the block «Tick off today» only, not again as an own row, under «Swim or sauna today?» or in «What does me good».': 'Öffne Heute: «Freunde», «Gym» oder «Kaltwasser» stehen nur im Block «Heute abhaken», nicht nochmals als eigene Zeile, unter «Heute baden oder Sauna?» oder in «Was mir gut tut».',
    'Press a field of the block for a long time (right click on a computer): the window shows the circles of the last 7 days on top.': 'Drücke eine Kachel im Block lange (am Computer Rechtsklick): das Fenster zeigt oben die Kreise der letzten 7 Tage.',
  },
};
