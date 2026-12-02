// «Woche beliebig blättern» (Noah 30.11.2026 «nicht nur diese und nächste woche, sondern beliebig»)
export default {
  title: 'Any week, back and forward',
  lead: 'On the page Week you can now go to any week: past ones and future ones.',
  points: [
    { text: 'Under the title stand two arrows with the dates of the shown week and «This week» to jump back. The title says which week it is: «Last week», «Next week» or «Week 52». Past weeks show what stood in them (dates, to-dos, sessions, holidays) without suggestions', go: { href: '#/week', where: 'Week › Week.' } },
  ],
  small: [{ box: 'new', text: 'About a year back and forward; in a week without anything the page says so' }],
  test: [
    'Open Week and tap the left arrow: the title says «Last week», the dates change, no suggestions stand there.',
    'Tap the left arrow once more and then «This week»: you are back. Tap the right arrow three times: a later week with its own dates, and «Add» there starts on the Monday of that week.',
  ],
  since: [],
  de: {
    'Any week, back and forward': 'Jede Woche, vor und zurück',
    'On the page Week you can now go to any week: past ones and future ones.': 'Auf der Seite Woche kommst du jetzt zu jeder Woche: vergangene und kommende.',
    'Under the title stand two arrows with the dates of the shown week and «This week» to jump back. The title says which week it is: «Last week», «Next week» or «Week 52». Past weeks show what stood in them (dates, to-dos, sessions, holidays) without suggestions': 'Unter dem Titel stehen zwei Pfeile mit dem Datum der gezeigten Woche und «Diese Woche» zum Zurückspringen. Der Titel sagt, welche Woche es ist: «Letzte Woche», «Nächste Woche» oder «Woche 52». Vergangene Wochen zeigen, was darin stand (Termine, Aufgaben, Einheiten, Ferien), ohne Vorschläge.',
    'Week › Week.': 'Woche › Woche.',
    'About a year back and forward; in a week without anything the page says so': 'Etwa ein Jahr zurück und voraus; in einer Woche ohne Einträge sagt die Seite das.',
    'Open Week and tap the left arrow: the title says «Last week», the dates change, no suggestions stand there.': 'Öffne Woche und tippe den linken Pfeil: der Titel sagt «Letzte Woche», das Datum ändert sich, Vorschläge stehen dort keine.',
    'Tap the left arrow once more and then «This week»: you are back. Tap the right arrow three times: a later week with its own dates, and «Add» there starts on the Monday of that week.': 'Tippe den linken Pfeil noch einmal und dann «Diese Woche»: du bist zurück. Tippe dreimal den rechten Pfeil: eine spätere Woche mit eigenem Datum, und «Hinzufügen» beginnt dort am Montag dieser Woche.',
  },
};
