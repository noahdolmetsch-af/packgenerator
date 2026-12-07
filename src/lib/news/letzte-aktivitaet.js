// «Letzte Aktivität zuoberst auf Heute» (Noah 06.12.2026): the newest thing done, every sport, at the top of Heute, with the way to all its evaluations and to the list
export default {
  title: 'Your last activity at the top of Today',
  lead: 'Right under the greeting stands what you did last, every sport, with one tap to all its evaluations.',
  points: [
    { text: 'Today shows your last activity at the top: numbers, time in the heart rate zones and the time before', go: { href: '#/', steps: [{ sel: '[data-letzte]' }], where: 'Shows on Today under the greeting, once you have a finished activity.' } },
    { text: '«All activities» lists everything you did, every sport, also what you only ticked', go: { href: '#/flow/training?view=list', steps: [{ sel: '[data-activity]' }], where: 'Shows in Training › Activities, once you have a finished activity.' } },
  ],
  small: [{ box: 'new', text: 'The tile «Strava» under «More» no longer shows the activity a second time' }],
  test: [
    'Open Today: under the greeting stands the card «Last activity» with your newest activity.',
    'Tap «All evaluations»: the page of the activity opens with heart rate over time, power, laps and more.',
    'Go back and tap «All activities»: the list shows every sport, also those you only ticked («Ticked»).',
  ],
  since: ['f.lastactivity'],
  ohneBild: 'The card and the list need a finished activity; the fictional data set of the picture tool has none, so the spot never lights. The pictures with seeded activities are in the PR.',
  de: {
    'Your last activity at the top of Today': 'Deine letzte Aktivität ganz oben auf Heute',
    'Right under the greeting stands what you did last, every sport, with one tap to all its evaluations.': 'Direkt unter dem Gruss steht, was du zuletzt gemacht hast, jede Sportart, mit einem Tipp zu allen Auswertungen.',
    'Today shows your last activity at the top: numbers, time in the heart rate zones and the time before': 'Heute zeigt deine letzte Aktivität ganz oben: Zahlen, Zeit in den Pulszonen und das Mal davor',
    '«All activities» lists everything you did, every sport, also what you only ticked': '«Alle Aktivitäten» listet alles auf, was du gemacht hast, jede Sportart, auch was du nur abgehakt hast',
    'Shows on Today under the greeting, once you have a finished activity.': 'Steht auf Heute unter dem Gruss, sobald du eine abgeschlossene Aktivität hast.',
    'Shows in Training › Activities, once you have a finished activity.': 'Steht in Training › Aktivitäten, sobald du eine abgeschlossene Aktivität hast.',
    'The tile «Strava» under «More» no longer shows the activity a second time': 'Die Kachel «Strava» unter «Mehr» zeigt die Aktivität nicht mehr ein zweites Mal',
    'Open Today: under the greeting stands the card «Last activity» with your newest activity.': 'Öffne Heute: Unter dem Gruss steht die Karte «Letzte Aktivität» mit deiner neusten Aktivität.',
    'Tap «All evaluations»: the page of the activity opens with heart rate over time, power, laps and more.': 'Tippe auf «Alle Auswertungen»: Die Seite der Aktivität öffnet sich mit Puls über die Zeit, Leistung, Runden und mehr.',
    'Go back and tap «All activities»: the list shows every sport, also those you only ticked («Ticked»).': 'Geh zurück und tippe auf «Alle Aktivitäten»: Die Liste zeigt jede Sportart, auch die, die du nur abgehakt hast («Abgehakt»).',
  },
};
