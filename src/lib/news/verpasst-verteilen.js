// «Verpasst? Ich verteile neu» (Noah 29.11.2026 «1a 2a 3a 4a 5a», Thread «Wochenplan-Vorschläge verlässlich machen»)
export default {
  title: 'Missed one? I will spread it again',
  lead: 'A session you did not do gets a suggestion with a day and a time that fit, and one button spreads them all.',
  points: [
    { text: 'Every missed session of this week gets a day and a time with the reason: a free day, no second hard session, dry weather, the hours of your week. Next week is possible when this one is full. One button spreads all of them, with Undo', go: { href: '#/flow/training', where: 'Training › Week › «Missed one? I will spread it again».' } },
    { text: 'A hard or long session that only fits shorter can be shortened, and when an activity after the missed day already covers it, the card asks «Does that count?»', go: { href: '#/flow/training', where: 'Training › Week › «Missed one? I will spread it again».' } },
    { text: '«Let it go» asks why (sick, no time, not in the mood, did something else); the reason only shows in the analyses', go: { href: '#/flow/training?view=ana', where: 'Training › Analysen › «Plan kept?».' } },
  ],
  small: [],
  test: [
    'Plan a session on an earlier day of this week and do not tick it. Look at Training › Week: the card «Missed one? I will spread it again» shows a day and a time with the reason.',
    'Tap the day: the session moves there, «Undo» brings it back. «Another day» lets you pick any day, also next week. «Let it go» asks why.',
  ],
  since: [],
  de: {
    'Missed one? I will spread it again': 'Verpasst? Ich verteile neu',
    'A session you did not do gets a suggestion with a day and a time that fit, and one button spreads them all.': 'Eine Einheit, die du nicht gemacht hast, bekommt einen Vorschlag mit Tag und Zeit, die passen, und ein Knopf verteilt alle.',
    'Every missed session of this week gets a day and a time with the reason: a free day, no second hard session, dry weather, the hours of your week. Next week is possible when this one is full. One button spreads all of them, with Undo': 'Jede verpasste Einheit dieser Woche bekommt Tag und Zeit mit dem Grund: ein freier Tag, keine zweite harte Einheit, trockenes Wetter, die Stunden deiner Woche. Nächste Woche ist möglich, wenn diese voll ist. Ein Knopf verteilt alle, mit Rückgängig',
    'Training › Week › «Missed one? I will spread it again».': 'Training › Woche › «Verpasst? Ich verteile neu».',
    'A hard or long session that only fits shorter can be shortened, and when an activity after the missed day already covers it, the card asks «Does that count?»': 'Eine harte oder lange Einheit, die nur kürzer passt, lässt sich kürzen, und deckt eine Aktivität nach dem verpassten Tag sie schon ab, fragt die Karte «Zählt das?»',
    '«Let it go» asks why (sick, no time, not in the mood, did something else); the reason only shows in the analyses': '«Loslassen» fragt nach dem Grund (krank, keine Zeit, keine Lust, anderes gemacht); der Grund zeigt sich nur in den Analysen',
    'Training › Analysen › «Plan kept?».': 'Training › Analysen › «Plan erfüllt?».',
    'Plan a session on an earlier day of this week and do not tick it. Look at Training › Week: the card «Missed one? I will spread it again» shows a day and a time with the reason.': 'Plane eine Einheit an einem früheren Tag dieser Woche und hake sie nicht ab. Öffne Training › Woche: die Karte «Verpasst? Ich verteile neu» zeigt Tag und Zeit mit dem Grund.',
    'Tap the day: the session moves there, «Undo» brings it back. «Another day» lets you pick any day, also next week. «Let it go» asks why.': 'Tippe den Tag: die Einheit zieht dorthin, «Rückgängig» holt sie zurück. «Anderer Tag» lässt dich jeden Tag wählen, auch in der nächsten Woche. «Loslassen» fragt nach dem Grund.',
  },
};
