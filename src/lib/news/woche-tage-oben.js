// Browser-Rundgang 06.12.2026, Fund 3 (Noah «3a» 07.12.2026): die Seite Woche zeigt die Tage zuerst
export default {
  title: 'The week page starts with the days',
  lead: 'The seven days now stand right under the title. The wrap-up and the hint «Free time» come below them.',
  points: [
    { text: 'The days of the week come first, right under the title and the numbers. The week wrap-up, the hint «Free time and good weather» and «Your body today» stand below the days', go: { href: '#/week', where: 'Week › under the title.' } },
    { text: 'The words «done in Aktiv» no longer repeat in every entry: a done entry shows its minutes, and one line under the days says «Struck through: done in Aktiv»', go: { href: '#/week', where: 'Week › under the days.' } },
  ],
  small: [],
  test: [
    'Open Week: right under «This week» and the three numbers you see the days.',
    'Scroll down: first a line «Struck through: done in Aktiv», then the wrap-up and the hint «Free time».',
    'An entry you ticked in Aktiv shows only its minutes, not the long text.',
  ],
  since: [],
  de: {
    'The week page starts with the days': 'Die Seite Woche beginnt mit den Tagen',
    'The seven days now stand right under the title. The wrap-up and the hint «Free time» come below them.': 'Die sieben Tage stehen jetzt direkt unter dem Titel. Der Wochen-Abschluss und der Hinweis «Freie Zeit» kommen darunter.',
    'The days of the week come first, right under the title and the numbers. The week wrap-up, the hint «Free time and good weather» and «Your body today» stand below the days': 'Die Tage der Woche kommen zuerst, direkt unter dem Titel und den Zahlen. Der Wochen-Abschluss, der Hinweis «Freie Zeit und gutes Wetter» und «Dein Körper heute» stehen unter den Tagen.',
    'Week › under the title.': 'Woche › unter dem Titel.',
    'The words «done in Aktiv» no longer repeat in every entry: a done entry shows its minutes, and one line under the days says «Struck through: done in Aktiv»': 'Der Text «erledigt in «Heute abhaken»» wiederholt sich nicht mehr in jedem Eintrag: Ein erledigter Eintrag zeigt seine Minuten, und eine Zeile unter den Tagen sagt «Durchgestrichen: erledigt in «Heute abhaken»».',
    'Week › under the days.': 'Woche › unter den Tagen.',
    'Open Week: right under «This week» and the three numbers you see the days.': 'Öffne Woche: Direkt unter «Diese Woche» und den drei Zahlen siehst du die Tage.',
    'Scroll down: first a line «Struck through: done in Aktiv», then the wrap-up and the hint «Free time».': 'Scrolle nach unten: Zuerst eine Zeile «Durchgestrichen: erledigt in «Heute abhaken»», dann der Wochen-Abschluss und der Hinweis «Freie Zeit».',
    'An entry you ticked in Aktiv shows only its minutes, not the long text.': 'Ein Eintrag, den du in «Heute abhaken» abgehakt hast, zeigt nur seine Minuten, nicht den langen Text.',
  },
};
