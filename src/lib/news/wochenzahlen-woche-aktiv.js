// «Eine Wochenrechnung», zweiter Teil (Noah «ja» 06.12.2026, Gesamtklicktest Fund B1, Thread «Wochenplan-Vorschläge verlässlich machen»)
export default {
  title: 'The same week on every page',
  lead: 'The week page and the head of Active now count your week like Training does: the same units done, the same hours, the same plan.',
  points: [
    { text: 'The line on the week page says «k of n units done · hours (Plan: hours)». The units and hours done are the same numbers as on Training, and «Plan» is the same «Planned»', go: { href: '#/week', where: 'Week, under the title.' } },
    { text: 'The head of Active («this week k of n units») counts the units you really did, with a tick, your watch or Strava, once each. The dates still to come are added to it', go: { href: '#/flow', where: 'Active, the line under the title and the week card.' } },
  ],
  small: [],
  test: [
    'Open Training › Week and note «Done» and «Planned» of this week.',
    'Open Week: the line under the title says the same hours done and the same «Plan».',
    'Open Active: «this week k of n units» starts with the number of units that Training counts as done.',
  ],
  since: [],
  de: {
    'The same week on every page': 'Dieselbe Woche auf jeder Seite',
    'The week page and the head of Active now count your week like Training does: the same units done, the same hours, the same plan.': 'Die Seite «Woche» und der Kopf von Aktiv zählen deine Woche jetzt wie Training: dieselben erledigten Einheiten, dieselben Stunden, derselbe Plan.',
    'The line on the week page says «k of n units done · hours (Plan: hours)». The units and hours done are the same numbers as on Training, and «Plan» is the same «Planned»': 'Die Zeile auf der Seite «Woche» sagt «k von n Einheiten erledigt · Stunden (Plan: Stunden)». Die erledigten Einheiten und Stunden sind dieselben Zahlen wie auf Training, und «Plan» ist dasselbe «Geplant».',
    'Week, under the title.': 'Woche, unter dem Titel.',
    'The head of Active («this week k of n units») counts the units you really did, with a tick, your watch or Strava, once each. The dates still to come are added to it': 'Der Kopf von Aktiv («diese Woche k von n Einheiten») zählt die Einheiten, die du wirklich gemacht hast, mit Haken, Uhr oder Strava, je einmal. Die Termine, die noch kommen, kommen dazu.',
    'Active, the line under the title and the week card.': 'Aktiv, die Zeile unter dem Titel und die Wochenkarte.',
    'Open Training › Week and note «Done» and «Planned» of this week.': 'Öffne Training › Woche und merke dir «Erledigt» und «Geplant» dieser Woche.',
    'Open Week: the line under the title says the same hours done and the same «Plan».': 'Öffne Woche: Die Zeile unter dem Titel nennt dieselben erledigten Stunden und denselben «Plan».',
    'Open Active: «this week k of n units» starts with the number of units that Training counts as done.': 'Öffne Aktiv: «diese Woche k von n Einheiten» beginnt mit der Zahl der Einheiten, die Training als erledigt zählt.',
  },
};
