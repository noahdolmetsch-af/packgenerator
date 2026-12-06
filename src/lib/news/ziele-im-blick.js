// «Ziele im Blick» (Noah 05.12.2026 «1c 2c 3b 4a 5a 6a 7c 8b»): one look over all goals, a card on Heute, a window per goal, calm patterns
export default {
  title: 'Goals at a glance',
  lead: 'One look at where you are on course and where a little gas fits.',
  points: [
    { text: 'A card on Heute says how many goals are on course and offers at most three ways to step on the gas', go: { href: '#/', where: 'Heute, under «Für heute», as soon as one goal has a time frame.' } },
    { text: 'The page «Goals» lists every goal by time frame; tap one for its history and «Going on like this»', go: { href: '#/flow/ziele', where: 'Woche › Training › Goals.' } },
    { text: 'Calm patterns from your own days, each with «Where does the number come from?»', go: { href: '#/flow/ziele', where: 'At the end of the page «Goals».' } },
  ],
  small: [{ box: 'new', text: 'Only offers, never red, nothing is an order; none while your form says rest' }],
  test: [
    'Open Heute: under «Für heute» the card says how many goals are on course.',
    'Tap «All goals»: the goals stand in sections by time frame.',
    'Tap a goal with a history, for example the bike km of the year: the window shows the year and «Going on like this».',
  ],
  since: ['f.ziele'],
  de: {
    'Goals at a glance': 'Ziele im Blick',
    'One look at where you are on course and where a little gas fits.': 'Ein Blick darauf, wo du auf Kurs bist und wo etwas Gas passt.',
    'A card on Heute says how many goals are on course and offers at most three ways to step on the gas': 'Eine Karte auf Heute sagt, wie viele Ziele auf Kurs sind, und bietet höchstens drei Wege an, etwas Gas zu geben',
    'Heute, under «Für heute», as soon as one goal has a time frame.': 'Heute, unter «Für heute», sobald ein Ziel einen Zeitraum hat.',
    'The page «Goals» lists every goal by time frame; tap one for its history and «Going on like this»': 'Die Seite «Ziele» listet jedes Ziel nach Zeitraum; ein Tipp zeigt seinen Verlauf und «Wenn es so weitergeht»',
    'Woche › Training › Goals.': 'Woche › Training › Ziele.',
    'Calm patterns from your own days, each with «Where does the number come from?»': 'Ruhige Muster aus deinen eigenen Tagen, je mit «Woher kommt die Zahl?»',
    'At the end of the page «Goals».': 'Am Ende der Seite «Ziele».',
    'Only offers, never red, nothing is an order; none while your form says rest': 'Nur Angebote, nie rot, nichts ist ein Muss; keine, solange deine Form «Ruhe» sagt',
    'Open Heute: under «Für heute» the card says how many goals are on course.': 'Öffne Heute: Unter «Für heute» sagt die Karte, wie viele Ziele auf Kurs sind.',
    'Tap «All goals»: the goals stand in sections by time frame.': 'Tippe auf «Alle Ziele»: Die Ziele stehen in Abschnitten nach Zeitraum.',
    'Tap a goal with a history, for example the bike km of the year: the window shows the year and «Going on like this».': 'Tippe auf ein Ziel mit Verlauf, zum Beispiel die Velo-km des Jahres: Das Fenster zeigt das Jahr und «Wenn es so weitergeht».',
  },
};
