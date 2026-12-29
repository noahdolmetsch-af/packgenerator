// «Widersprüche-Jagd» Runde 4 (Noah 28.12.2026 «ja»: Rennen und die übrigen Bereiche)
export default {
  title: 'A cancelled race looks cancelled, and race mode stops counting at the last day',
  lead: 'A race you marked «Not going» shows the one calm page on the race page and the race check; race mode never says «day 556»; a goal without steps no longer says «0 of 0 steps».',
  points: [
    {
      text: 'A race that does not take place shows the calm page «This tour is not riding» with «Plan again» on its race page and on its race check, instead of the plan with «registration overdue» and «load the route»',
      go: { href: '#/race' },
    },
    {
      text: 'In race mode «Save for day …» never counts past the last day of the race: a race from last year says «day 5» of its 5 days, not «day 556»',
      go: { href: '#/race' },
    },
    {
      text: 'A goal in the Compass that has no steps yet says «No steps yet» instead of «0 of 0 steps»',
      go: { href: '#/me/compass' },
    },
  ],
  test: [
    'Mark a race «Not going» (Trips › Races › the race › «⋯»): open its race page. It shows «This tour is not riding» and «Plan again», no tabs and no «overdue».',
    'Open the tab «Race mode» of a race that already took place and scroll to «Contact points»: the button says «Save for day» with the last day of that race, not a number in the hundreds.',
    'Open the Compass and a goal without steps: the line says «No steps yet».',
  ],
  since: [],
  de: {
    'A cancelled race looks cancelled, and race mode stops counting at the last day': 'Ein abgesagtes Rennen sieht abgesagt aus, und der Rennmodus zählt nur bis zum letzten Tag',
    'A race you marked «Not going» shows the one calm page on the race page and the race check; race mode never says «day 556»; a goal without steps no longer says «0 of 0 steps».': 'Ein Rennen, das du auf «Fällt aus» gesetzt hast, zeigt auf seiner Rennen-Seite und im Rennen-Check die eine ruhige Seite; der Rennmodus sagt nie «Tag 556»; ein Ziel ohne Schritte sagt nicht mehr «0 von 0 Schritten».',
    'A race that does not take place shows the calm page «This tour is not riding» with «Plan again» on its race page and on its race check, instead of the plan with «registration overdue» and «load the route»': 'Ein Rennen, das ausfällt, zeigt auf seiner Rennen-Seite und im Rennen-Check die ruhige Seite «Diese Tour fällt aus» mit «Wieder planen», statt des Plans mit «Anmeldung überfällig» und «Route laden»',
    'In race mode «Save for day …» never counts past the last day of the race: a race from last year says «day 5» of its 5 days, not «day 556»': 'Im Rennmodus zählt «Für Tag … speichern» nie über den letzten Tag des Rennens hinaus: Ein Rennen vom letzten Jahr sagt «Tag 5» von 5 Tagen, nicht «Tag 556»',
    'A goal in the Compass that has no steps yet says «No steps yet» instead of «0 of 0 steps»': 'Ein Ziel im Kompass ohne Schritte sagt «Noch keine Schritte» statt «0 von 0 Schritten»',
    'Mark a race «Not going» (Trips › Races › the race › «⋯»): open its race page. It shows «This tour is not riding» and «Plan again», no tabs and no «overdue».': 'Setze ein Rennen auf «Fällt aus» (Touren › Rennen › das Rennen › «⋯») und öffne seine Rennen-Seite. Sie zeigt «Diese Tour fällt aus» und «Wieder planen», keine Reiter und kein «überfällig».',
    'Open the tab «Race mode» of a race that already took place and scroll to «Contact points»: the button says «Save for day» with the last day of that race, not a number in the hundreds.': 'Öffne den Reiter «Rennmodus» eines Rennens, das schon war, und scrolle zu «Kontaktpunkte»: Der Knopf sagt «Für Tag … speichern» mit dem letzten Tag dieses Rennens, nicht mit einer Zahl in den Hunderten.',
    'Open the Compass and a goal without steps: the line says «No steps yet».': 'Öffne den Kompass und ein Ziel ohne Schritte: Die Zeile sagt «Noch keine Schritte».',
  },
};
