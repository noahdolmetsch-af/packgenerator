// «Ziel anpassen?» (Noah «3c» 21.12.2026, Thread «Auswerten und Trainingsfortschritt live prüfen»)
export default {
  title: 'Does the goal still fit?',
  lead: 'Where the goal of an activity and what really happened are far apart, the app now says so in one calm sentence and leads to the goal. Nothing changes by itself.',
  points: [
    { text: 'Under «Rest and rituals» in the Sports year: a sentence like «The goal is 7 a week, the mean was 0.5. Does the goal still fit?» with the link «Adjust goal»', go: { href: '#/auswerten/sportjahr' } },
    { text: 'The same on the page of a sport that has a goal, when the last 26 weeks are far from it', go: { href: '#/auswerten/sportjahr' } },
    { text: 'The sentence shows only for at least 8 weeks and when the mean is under 40 % or at least twice the goal, with at least 2 units', go: { href: '#/auswerten/sportjahr' } },
  ],
  small: [],
  test: [
    'Open Auswerten › Sports year, period «Year»: under «Rest and rituals» an activity with a goal far from your times shows the sentence and the link «Adjust goal».',
    'Tap «Adjust goal»: the editor of the activity opens; nothing was changed before.',
  ],
  since: [],
  ohneBild: 'The sentence is shown in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'Does the goal still fit?': 'Passt das Ziel noch?',
    'Where the goal of an activity and what really happened are far apart, the app now says so in one calm sentence and leads to the goal. Nothing changes by itself.': 'Wo das Ziel einer Aktivität und das, was wirklich geschah, weit auseinanderliegen, sagt die App das jetzt in einem ruhigen Satz und führt zum Ziel. Von selbst ändert sich nichts.',
    'Under «Rest and rituals» in the Sports year: a sentence like «The goal is 7 a week, the mean was 0.5. Does the goal still fit?» with the link «Adjust goal»': 'Unter «Erholung und Rituale» im Sportjahr: ein Satz wie «Das Ziel sind 7 pro Woche, im Mittel waren es 0,5. Passt das Ziel noch?» mit dem Link «Ziel anpassen»',
    'The same on the page of a sport that has a goal, when the last 26 weeks are far from it': 'Dasselbe auf der Seite einer Sportart mit Ziel, wenn die letzten 26 Wochen weit davon entfernt sind',
    'The sentence shows only for at least 8 weeks and when the mean is under 40 % or at least twice the goal, with at least 2 units': 'Der Satz erscheint erst ab 8 Wochen und wenn der Mittelwert unter 40 % oder bei mindestens dem Doppelten des Ziels liegt, mit mindestens 2 Einheiten',
    'Open Auswerten › Sports year, period «Year»: under «Rest and rituals» an activity with a goal far from your times shows the sentence and the link «Adjust goal».': 'Öffne Auswerten › Sportjahr, Zeitraum «Jahr»: Unter «Erholung und Rituale» zeigt eine Aktivität mit einem Ziel weit von deinen Malen den Satz und den Link «Ziel anpassen».',
    'Tap «Adjust goal»: the editor of the activity opens; nothing was changed before.': 'Tippe auf «Ziel anpassen»: Der Editor der Aktivität öffnet sich; vorher wurde nichts geändert.',
  },
};
