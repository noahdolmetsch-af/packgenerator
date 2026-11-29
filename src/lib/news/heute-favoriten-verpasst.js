// «Favoriten einzeilig» (Noah 29.11.2026 «b», «Einzeilig bauen», Thread «Lieblingsinhalte besser sichtbar machen») und
// «Verpasst? Ich verteile neu» (Noah 29.11.2026 «1a 2a 3a 4a 5a», Thread «Wochenplan-Vorschläge verlässlich machen»): ein gemeinsamer Heute-PR (Noah «a»)
export default {
  title: 'Favourites in one line, and missed sessions spread again',
  lead: 'Today starts with what you tick every day; your favourites follow as one quiet line. A session you missed gets a day and a time that fit.',
  points: [
    { text: 'Open Today: «Tick off today» stands first, your favourites as one line of chips right under it', go: { href: '#/', steps: [{ sel: '[data-pins-tile]' }] } },
    { text: 'Every missed session of this week gets a day and a time with the reason; one button spreads all of them, with Undo', go: { href: '#/flow/training', where: 'Training › Week › «Missed one? I will spread it again».' } },
    { text: 'A long session can be shortened to fit, «Does that count?» asks when an activity covers it, and «Let it go» asks why', go: { href: '#/flow/training', where: 'Training › Week › «Missed one? I will spread it again».' } },
  ],
  small: [{ box: 'nicer', text: 'The main thing of Today shows without scrolling on a phone' }],
  test: [
    'Open Today on the phone: «Tick off today» stands first under the greeting and the chips, your favourites as one line of chips right under it. Swipe the line sideways, tap «All» for the window with the groups.',
    'Plan a session on an earlier day of this week and do not tick it. Look at Training › Week: the card «Missed one? I will spread it again» shows a day and a time with the reason.',
    'Tap the day: the session moves there, «Undo» brings it back. «Let it go» asks why.',
  ],
  since: [],
  de: {
    'Favourites in one line, and missed sessions spread again': 'Favoriten in einer Zeile, und verpasste Einheiten neu verteilt',
    'Today starts with what you tick every day; your favourites follow as one quiet line. A session you missed gets a day and a time that fit.': 'Heute beginnt mit dem, was du täglich abhakst; deine Favoriten folgen als eine ruhige Zeile. Eine verpasste Einheit bekommt Tag und Zeit, die passen.',
    'Open Today: «Tick off today» stands first, your favourites as one line of chips right under it': 'Öffne Heute: «Heute abhaken» steht zuerst, deine Favoriten als eine Zeile Chips gleich darunter',
    'Every missed session of this week gets a day and a time with the reason; one button spreads all of them, with Undo': 'Jede verpasste Einheit dieser Woche bekommt Tag und Zeit mit dem Grund; ein Knopf verteilt alle, mit Rückgängig',
    'Training › Week › «Missed one? I will spread it again».': 'Training › Woche › «Verpasst? Ich verteile neu».',
    'A long session can be shortened to fit, «Does that count?» asks when an activity covers it, and «Let it go» asks why': 'Eine lange Einheit lässt sich kürzen, «Zählt das?» fragt, wenn eine Aktivität sie abdeckt, und «Loslassen» fragt nach dem Grund',
    'The main thing of Today shows without scrolling on a phone': 'Die Hauptsache von Heute zeigt sich am Handy ohne Scrollen',
    'Open Today on the phone: «Tick off today» stands first under the greeting and the chips, your favourites as one line of chips right under it. Swipe the line sideways, tap «All» for the window with the groups.': 'Öffne Heute am Handy: «Heute abhaken» steht zuerst unter dem Gruss und den Chips, deine Favoriten als eine Zeile Chips gleich darunter. Wische die Zeile zur Seite, tippe auf «Alle» für das Fenster mit den Gruppen.',
    'Plan a session on an earlier day of this week and do not tick it. Look at Training › Week: the card «Missed one? I will spread it again» shows a day and a time with the reason.': 'Plane eine Einheit an einem früheren Tag dieser Woche und hake sie nicht ab. Öffne Training › Woche: die Karte «Verpasst? Ich verteile neu» zeigt Tag und Zeit mit dem Grund.',
    'Tap the day: the session moves there, «Undo» brings it back. «Let it go» asks why.': 'Tippe den Tag: die Einheit zieht dorthin, «Rückgängig» holt sie zurück. «Loslassen» fragt nach dem Grund.',
  },
};
