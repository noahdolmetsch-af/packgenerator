// «Erholung in der Wochenzeile» (Noah «1-5a» 07.12.2026, thread «App-Aufbau als Übersicht zeigen»): the week line also names the rest days
export default {
  title: 'Rest in your week line',
  lead: 'The quiet line on the week card now also says on how many days you rested, for example with a sauna.',
  points: [
    { text: 'The line reads «Outdoors on 5 of 7 days · Meditation on 3 days · Rest on 2 days», only to look at, never a grade', go: { href: '#/', steps: [{ sel: '[data-wk-stand]' }], where: 'Today › the week card, from Sunday 17:00 to Monday 12:00, under «Active on … days».' } },
  ],
  small: [{ box: 'new', text: 'Rest counts as no training and no hours, it only says that it happened' }],
  test: [
    'Tick Sauna on two days of a week (Today › Tick off today, or «Yesterday» for an earlier day).',
    'On Sunday evening open Today: the week card shows «Rest on 2 days» after Outdoors and meditation.',
  ],
  since: [],
  de: {
    'Rest in your week line': 'Erholung in deiner Wochenzeile',
    'The quiet line on the week card now also says on how many days you rested, for example with a sauna.': 'Die ruhige Zeile auf der Wochenkarte sagt jetzt auch, an wie vielen Tagen du dich erholt hast, zum Beispiel mit einer Sauna.',
    'The line reads «Outdoors on 5 of 7 days · Meditation on 3 days · Rest on 2 days», only to look at, never a grade': 'Die Zeile lautet «Draussen an 5 von 7 Tagen · Meditation an 3 Tagen · Erholung an 2 Tagen», nur zum Anschauen, nie eine Wertung',
    'Rest counts as no training and no hours, it only says that it happened': 'Erholung zählt weder als Training noch als Stunden, die Zeile sagt nur, dass sie stattgefunden hat',
    'Tick Sauna on two days of a week (Today › Tick off today, or «Yesterday» for an earlier day).': 'Hake die Sauna an zwei Tagen einer Woche ab (Heute › Heute abhaken, oder «Gestern» für einen früheren Tag).',
    'On Sunday evening open Today: the week card shows «Rest on 2 days» after Outdoors and meditation.': 'Öffne am Sonntagabend Heute: die Wochenkarte zeigt «Erholung an 2 Tagen» nach Draussen und Meditation.',
  },
};
