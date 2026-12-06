// «Auswerten: eine Ebene» (Noah 06.12.2026 «ja» zu «Chips und Reiter in Auswerten auf eine Ebene?»)
export default {
  title: 'Auswerten: one list of pages on a computer',
  lead: 'On a computer the pages of an Auswerten tab now stand nested under the tab in the sidebar, and the row of chips above the title is gone, so there is one list, not two.',
  points: [
    { text: 'In Auswerten the sidebar of a computer lists the pages of the open tab (Week: Week, Rides, Answers evaluated, Insights) under it, and the row of chips on top no longer repeats them; a phone keeps the tab bar and the chips', go: { href: '#/auswerten/woche', where: 'On a computer open Auswerten › Week: the pages stand under «Week» in the sidebar.' } },
  ],
  small: [],
  test: [
    'On a computer (1440 px wide) open Auswerten › Week: under «Week» in the sidebar stand Week, Rides, Answers evaluated and Insights, the open one is marked, and above the title there is no row of chips.',
    'Tap «Rides» in the sidebar, then «Erreicht» and «Heatmap»: every page opens at its address and stays marked; on a phone the tab bar and the chips are as before.',
  ],
  since: [],
  de: {
    'Auswerten: one list of pages on a computer': 'Auswerten: eine Liste der Seiten am Computer',
    'On a computer the pages of an Auswerten tab now stand nested under the tab in the sidebar, and the row of chips above the title is gone, so there is one list, not two.': 'Am Computer stehen die Seiten eines Auswerten-Reiters jetzt verschachtelt unter dem Reiter in der Seitenleiste, und die Chipreihe über dem Titel fehlt, es gibt eine Liste statt zwei.',
    'In Auswerten the sidebar of a computer lists the pages of the open tab (Week: Week, Rides, Answers evaluated, Insights) under it, and the row of chips on top no longer repeats them; a phone keeps the tab bar and the chips': 'In Auswerten listet die Seitenleiste am Computer die Seiten des offenen Reiters (Woche: Woche, Fahrten, Antworten ausgewertet, Erkenntnisse) darunter auf, und die Chipreihe oben wiederholt sie nicht mehr; am Handy bleiben Reiterzeile und Chips',
    'On a computer open Auswerten › Week: the pages stand under «Week» in the sidebar.': 'Am Computer Auswerten › Woche öffnen: Die Seiten stehen unter «Woche» in der Seitenleiste.',
    'On a computer (1440 px wide) open Auswerten › Week: under «Week» in the sidebar stand Week, Rides, Answers evaluated and Insights, the open one is marked, and above the title there is no row of chips.': 'Am Computer (1440 px breit) Auswerten › Woche öffnen: Unter «Woche» in der Seitenleiste stehen Woche, Fahrten, Antworten ausgewertet und Erkenntnisse, die offene ist markiert, und über dem Titel steht keine Chipreihe.',
    'Tap «Rides» in the sidebar, then «Erreicht» and «Heatmap»: every page opens at its address and stays marked; on a phone the tab bar and the chips are as before.': 'In der Seitenleiste «Fahrten» antippen, dann «Erreicht» und «Heatmap»: Jede Seite öffnet an ihrer Adresse und bleibt markiert; am Handy sind Reiterzeile und Chips wie bisher.',
  },
};
