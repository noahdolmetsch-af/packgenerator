// «Papierkram schöner» (Noah 31.12.2026, Wahl «b»): Papierkram eines Rennens nach Dringlichkeit.
export default {
  title: 'Paperwork by urgency',
  lead: 'The paperwork of a race now shows what is due right now, soon and later, with the done ones folded away.',
  points: [
    {
      text: 'Paperwork of a race: «Right now», «Soon» and «Later», a round tick, the date in words and «2 of 8 done» on top; bell, change, copy and delete sit in the ⋯ of the row',
      go: { href: '#/race' },
    },
  ],
  small: [],
  test: [
    'Open a race › Prepare › Paperwork: the papers stand in «Right now», «Soon» and «Later» and the line on top says how many are done.',
    'Tick a paper: it moves to «Show done»; open the ⋯ of a row and choose «To my reminders»: it lands on your to-dos with its date.',
  ],
  since: [],
  de: {
    'Paperwork by urgency': 'Papierkram nach Dringlichkeit',
    'The paperwork of a race now shows what is due right now, soon and later, with the done ones folded away.': 'Der Papierkram eines Rennens zeigt jetzt, was sofort, bald und später dran ist, Erledigtes ist zugeklappt.',
    'Paperwork of a race: «Right now», «Soon» and «Later», a round tick, the date in words and «2 of 8 done» on top; bell, change, copy and delete sit in the ⋯ of the row': 'Papierkram eines Rennens: «Jetzt dran», «Bald» und «Später», ein runder Haken, das Datum in Worten und oben «2 von 8 erledigt»; Glocke, Ändern, Kopieren und Löschen sind im ⋯ der Zeile',
    'Open a race › Prepare › Paperwork: the papers stand in «Right now», «Soon» and «Later» and the line on top says how many are done.': 'Ein Rennen › Vorbereiten › Papierkram öffnen: Die Papiere stehen in «Jetzt dran», «Bald» und «Später», und die Zeile oben sagt, wie viele erledigt sind.',
    'Tick a paper: it moves to «Show done»; open the ⋯ of a row and choose «To my reminders»: it lands on your to-dos with its date.': 'Ein Papier abhaken: Es wandert zu «Erledigte zeigen»; das ⋯ einer Zeile öffnen und «Zu meinen Erinnerungen» wählen: Es landet mit Datum bei deinen To-dos.',
  },
};
