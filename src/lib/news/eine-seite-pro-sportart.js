// «Eine Seite pro Sportart» (Noah «2b» 13.12.2026, kompletter Navigationstest, Vorschlag 2): eine Reiterzeile über den Seiten einer Aktivität, dazu K-1
export default {
  title: 'Each activity is one page with tabs',
  lead: 'Logging, history, year and look back of an activity now stand together as one row of tabs: Record · History · Year · Look back.',
  points: [
    { text: 'Every page of an activity shows the same row of tabs, the open one filled', go: { href: '#/flow/sports', where: 'Week › My activities › an activity: the row under the title.' } },
    { text: 'Going straight from one sport to the next on its year page now shows the new sport at once', go: null },
  ],
  small: [],
  test: [
    'Open Week › My activities and tap an activity. Under the title stands «Record · History · Year · Look back»; tap «Year».',
    'On the year page tap the back button of the browser and forward again: title and numbers always belong to the sport you see in the address.',
  ],
  since: [],
  de: {
    'Each activity is one page with tabs': 'Jede Aktivität ist eine Seite mit Reitern',
    'Logging, history, year and look back of an activity now stand together as one row of tabs: Record · History · Year · Look back.': 'Erfassen, Verlauf, Jahr und Rückblick einer Aktivität stehen jetzt zusammen in einer Reiterzeile: Erfassen · Verlauf · Jahr · Rückblick.',
    'Every page of an activity shows the same row of tabs, the open one filled': 'Jede Seite einer Aktivität zeigt dieselbe Reiterzeile, die offene ist gefüllt',
    'Week › My activities › an activity: the row under the title.': 'Woche › Meine Aktivitäten › eine Aktivität: die Zeile unter dem Titel.',
    'Going straight from one sport to the next on its year page now shows the new sport at once': 'Wer auf der Jahresseite direkt von einer Sportart zur nächsten wechselt, sieht jetzt sofort die neue',
    'Open Week › My activities and tap an activity. Under the title stands «Record · History · Year · Look back»; tap «Year».': 'Öffne Woche › Meine Aktivitäten und tippe eine Aktivität an. Unter dem Titel steht «Erfassen · Verlauf · Jahr · Rückblick»; tippe «Jahr».',
    'On the year page tap the back button of the browser and forward again: title and numbers always belong to the sport you see in the address.': 'Tippe auf der Jahresseite im Browser auf Zurück und wieder Vor: Titel und Zahlen gehören immer zur Sportart, die gerade offen ist.',
  },
};
