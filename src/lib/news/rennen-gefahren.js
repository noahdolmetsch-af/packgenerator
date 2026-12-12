// «Rennen gefahren» (Noah 07.12.2026 «1-5a», 10.12.2026 «1-7 alle umsetzen», 12.12.2026 «ja», Thread «App reagiert auf jeden Haken»)
export default {
  title: 'Race ridden',
  lead: 'The race itself now has its tick: one tap keeps it, says a calm sentence and offers the look back.',
  points: [
    { text: 'Under «After that» the first box «Race ridden» keeps the day you rode it, says one calm sentence from your numbers and offers «Write the look back»; «Take back» undoes it', go: { href: '#/race', where: 'Trips › Races › a race › After that, the first box «Race ridden».' } },
  ],
  small: [],
  test: [
    'Open a race (the sample race works) › After that. From the day of the race the first box has the button «Race ridden».',
    'Tap it: the box shows «Ridden on …», one calm sentence and «Write the look back» (opens the look back of this trip).',
    '«Take back» removes the tick again; the sentence is off with Ich › Appearance › Operation › «Sentences about your numbers».',
  ],
  since: [],
  ohneBild: 'The box sits on the race page under «After that» and the tick is possible from the day of the race on; see the pictures of the pull request (390 and 1440 wide).',
  de: {
    'Trips › Races › a race › After that, the first box «Race ridden».': 'Touren › Rennen › ein Rennen › Danach, die erste Box «Rennen gefahren».',
    'Race ridden': 'Rennen gefahren',
    'The race itself now has its tick: one tap keeps it, says a calm sentence and offers the look back.': 'Das Rennen selbst hat jetzt seinen Haken: Ein Tipp hält es fest, sagt einen ruhigen Satz und bietet den Rückblick an.',
    'Under «After that» the first box «Race ridden» keeps the day you rode it, says one calm sentence from your numbers and offers «Write the look back»; «Take back» undoes it': 'Unter «Danach» hält die erste Box «Rennen gefahren» den Tag fest, an dem du gefahren bist, sagt einen ruhigen Satz aus deinen Zahlen und bietet «Rückblick schreiben» an; «Zurücknehmen» macht es rückgängig',
    'Open a race (the sample race works) › After that. From the day of the race the first box has the button «Race ridden».': 'Öffne ein Rennen (das Muster-Rennen geht) › Danach. Ab dem Renntag hat die erste Box den Knopf «Rennen gefahren».',
    'Tap it: the box shows «Ridden on …», one calm sentence and «Write the look back» (opens the look back of this trip).': 'Tippe darauf: Die Box zeigt «Gefahren am …», einen ruhigen Satz und «Rückblick schreiben» (öffnet den Rückblick dieser Tour).',
    '«Take back» removes the tick again; the sentence is off with Ich › Appearance › Operation › «Sentences about your numbers».': '«Zurücknehmen» entfernt den Haken wieder; der Satz ist mit Ich › Darstellung › Bedienung › «Sätze zu deinen Zahlen» ausgeschaltet.',
    'The box sits on the race page under «After that» and the tick is possible from the day of the race on; see the pictures of the pull request (390 and 1440 wide).': 'Die Box steht auf der Rennseite unter «Danach», der Haken geht ab dem Renntag; siehe die Bilder des Pull Requests (390 und 1440 breit).',
  },
};
