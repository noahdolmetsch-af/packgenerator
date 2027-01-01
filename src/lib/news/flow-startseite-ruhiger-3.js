// «Heute abhaken» zum dritten Mal ruhiger (Noah «alles umsetzen» 01.01.2027, Thread «Flow-Startseite mit impeccable testen»): Ideen aus dem neusten Bericht
export default {
  title: 'Tick off today: the rest of the week in one tap',
  lead: 'Empty days are one row, open goals can be planned with one tap, and «How was it?» shows two numbers first.',
  points: [
    { text: 'On a phone, empty days in the week card are one row («Fr to Su: nothing planned yet»); from Thursday a line offers to plan the open goals on the days left', go: { href: '#/flow', where: 'Tick off today › This week.' } },
    { text: '«How was it?» names distance and time first; pulse, zone minutes, kcal and steps open with «More»', go: { href: '#/flow', where: 'Tick off today › How was it?' } },
    { text: 'In January two chips stand under «My week goals»: «Your sports year 2026» and «Goals for 2027»', go: { href: '#/flow', where: 'Tick off today › My week goals.' } },
  ],
  small: [{ box: 'new', text: 'The quiet lines under the tiles say the same few words everywhere: «open», «1× to go», «on track».' }],
  test: [
    'Open Tick off today on a phone: empty days at the end of the week are one row.',
    'From Thursday: tap «Plan the rest of the week» under the week card, then Undo.',
    'Tap «More» in «How was it?»: pulse, zone minutes and kcal appear.',
  ],
  since: [],
  de: {
    'Tick off today: the rest of the week in one tap': 'Heute abhaken: der Rest der Woche mit einem Tipp',
    'Empty days are one row, open goals can be planned with one tap, and «How was it?» shows two numbers first.': 'Leere Tage sind eine Zeile, offene Ziele lassen sich mit einem Tipp planen, und «Wie war\'s?» zeigt zuerst zwei Zahlen.',
    'On a phone, empty days in the week card are one row («Fr to Su: nothing planned yet»); from Thursday a line offers to plan the open goals on the days left': 'Am Handy sind leere Tage in der Wochenkarte eine Zeile («Fr bis So: noch nichts geplant»); ab Donnerstag bietet eine Zeile an, die offenen Ziele auf die übrigen Tage zu verteilen',
    'Tick off today › This week.': 'Heute abhaken › Diese Woche.',
    '«How was it?» names distance and time first; pulse, zone minutes, kcal and steps open with «More»': '«Wie war\'s?» nennt zuerst Strecke und Zeit; Puls, Zonenminuten, kcal und Schritte öffnen sich mit «Mehr»',
    'Tick off today › How was it?': 'Heute abhaken › Wie war\'s?',
    'In January two chips stand under «My week goals»: «Your sports year 2026» and «Goals for 2027»': 'Im Januar stehen unter «Meine Wochenziele» zwei Chips: «Dein Sportjahr 2026» und «Ziele für 2027»',
    'Tick off today › My week goals.': 'Heute abhaken › Meine Wochenziele.',
    'The quiet lines under the tiles say the same few words everywhere: «open», «1× to go», «on track».': 'Die ruhigen Zeilen unter den Kacheln sagen überall dieselben wenigen Wörter: «offen», «noch 1×», «im Soll».',
    'Open Tick off today on a phone: empty days at the end of the week are one row.': 'Öffne Heute abhaken am Handy: leere Tage am Wochenende sind eine Zeile.',
    'From Thursday: tap «Plan the rest of the week» under the week card, then Undo.': 'Ab Donnerstag: tippe unter der Wochenkarte auf «Rest der Woche verteilen», dann auf «Rückgängig».',
    'Tap «More» in «How was it?»: pulse, zone minutes and kcal appear.': 'Tippe bei «Wie war\'s?» auf «Mehr»: Puls, Zonenminuten und kcal erscheinen.',
  },
};
