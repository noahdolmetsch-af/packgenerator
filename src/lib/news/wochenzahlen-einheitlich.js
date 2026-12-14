// «Wochenzahlen überall gleich» (Noah «a» 14.12.2026, Zahlen-Abgleich vom 13.12.), Teil 2: Aktiv-Kopf, Woche und Wochen-Abschluss
export default {
  title: 'The week says «x of y planned sessions» everywhere',
  lead: 'The head of Active, the week page and the Sunday wrap-up now count the same way: how many of the planned sessions you did, and behind it what you did beyond the plan.',
  points: [
    { text: 'Example: «5 of 11 planned sessions done + 4 more». Sessions of your watch without a plan stand behind the plan, so the first number is never bigger than the second', go: { href: '#/week', where: 'Week, the numbers under the title.' } },
    { text: 'The Sunday wrap-up says the same: «done» is everything you did, «still open» is what the plan still holds', go: { href: '#/week', where: 'Week, «Show the week wrap-up».' } },
  ],
  small: [],
  test: [
    'Open Active: the line under the title and the week card say «This week: x of y planned sessions (Mon to Sun)».',
    'Open Week: the first number under the title says «x of y planned sessions done», with «+ n more» behind it if you did more than planned.',
  ],
  since: [],
  de: {
    'The week says «x of y planned sessions» everywhere': 'Die Woche sagt überall «x von y geplanten Einheiten»',
    'The head of Active, the week page and the Sunday wrap-up now count the same way: how many of the planned sessions you did, and behind it what you did beyond the plan.': 'Der Kopf von Aktiv, die Woche und der Sonntags-Abschluss zählen jetzt gleich: wie viele der geplanten Einheiten du gemacht hast, und dahinter, was du über den Plan hinaus gemacht hast.',
    'Example: «5 of 11 planned sessions done + 4 more». Sessions of your watch without a plan stand behind the plan, so the first number is never bigger than the second': 'Beispiel: «5 von 11 geplanten Einheiten erledigt + 4 weitere». Einheiten deiner Uhr ohne Plan stehen hinter dem Plan, so ist die erste Zahl nie grösser als die zweite.',
    'Week, the numbers under the title.': 'Woche, die Zahlen unter dem Titel.',
    'The Sunday wrap-up says the same: «done» is everything you did, «still open» is what the plan still holds': 'Der Sonntags-Abschluss sagt dasselbe: «Erledigt» ist alles, was du gemacht hast, «Noch offen» ist, was der Plan noch enthält.',
    'Week, «Show the week wrap-up».': 'Woche, «Wochen-Abschluss zeigen».',
    'Open Active: the line under the title and the week card say «This week: x of y planned sessions (Mon to Sun)».': 'Öffne Aktiv: Die Zeile unter dem Titel und die Wochenkarte sagen «Diese Woche: x von y geplanten Einheiten (Mo bis So)».',
    'Open Week: the first number under the title says «x of y planned sessions done», with «+ n more» behind it if you did more than planned.': 'Öffne Woche: Die erste Zahl unter dem Titel sagt «x von y geplanten Einheiten erledigt», mit «+ n weitere» dahinter, wenn du mehr als geplant gemacht hast.',
  },
};
