// «Mehr Spuren im Wochenblick» (Noah «1a 2a 3a 4a 5a» 13.12.2026, Paket 2a, Thread «App aus einem Guss umsetzen»)
export default {
  title: 'Weekly review: more tracks, colours per sport',
  lead: 'The card «The week in tracks» can show more of your week: HRV, steps, active zone minutes and time in pulse zones, with your usual as a soft band and the week before as a dashed line.',
  points: [
    { text: 'From «More» on, buttons add tracks to the week (HRV, steps, active zone minutes, pulse zones); «Show the week before» and your usual band lie behind the bars', go: { href: '#/auswerten/woche', where: 'Evaluate › Weekly review › «The week in tracks» (choose «More» above).' } },
    { text: 'Moving is coloured per sport, in the colour of the sport, and the bars grow in gently unless movement is off', go: null },
  ],
  small: [],
  test: [
    'Open Evaluate › Weekly review and choose «More» under the title. At «The week in tracks» tap «Steps»: a new track appears.',
    'Tap «Show the week before»: dashed lines appear and a line under the card says what they mean.',
    'In «Moving» the bars show the colours of your sports, with a legend underneath when there is more than one sport.',
  ],
  since: [],
  ohneBild: 'The tracks need a few weeks of Fitbit and ride data; see the pictures of the pull request.',
  de: {
    'Evaluate › Weekly review › «The week in tracks» (choose «More» above).': 'Auswerten › Wochenblick › «Die Woche in Spuren» (oben «Mehr» wählen).',
    'Weekly review: more tracks, colours per sport': 'Wochenblick: mehr Spuren, Farben pro Sportart',
    'The card «The week in tracks» can show more of your week: HRV, steps, active zone minutes and time in pulse zones, with your usual as a soft band and the week before as a dashed line.': 'Die Karte «Die Woche in Spuren» kann mehr von deiner Woche zeigen: HFV, Schritte, Aktivzonen-Minuten und Zeit in Pulszonen, dazu dein Üblich als helles Band und die Vorwoche als gestrichelte Linie.',
    'From «More» on, buttons add tracks to the week (HRV, steps, active zone minutes, pulse zones); «Show the week before» and your usual band lie behind the bars': 'Ab «Mehr» fügen Knöpfe der Woche Spuren hinzu (HFV, Schritte, Aktivzonen-Minuten, Pulszonen); «Vorwoche anzeigen» und dein Üblich-Band liegen hinter den Balken',
    'Moving is coloured per sport, in the colour of the sport, and the bars grow in gently unless movement is off': 'Bewegen ist nach Sportart gefärbt, in der Farbe der Sportart, und die Balken wachsen sanft ein, ausser Bewegung ist aus',
    'Open Evaluate › Weekly review and choose «More» under the title. At «The week in tracks» tap «Steps»: a new track appears.': 'Öffne Auswerten › Wochenblick und wähle unter dem Titel «Mehr». Tippe bei «Die Woche in Spuren» auf «Schritte»: eine neue Spur erscheint.',
    'Tap «Show the week before»: dashed lines appear and a line under the card says what they mean.': 'Tippe auf «Vorwoche anzeigen»: gestrichelte Linien erscheinen, und eine Zeile unter der Karte sagt, was sie bedeuten.',
    'In «Moving» the bars show the colours of your sports, with a legend underneath when there is more than one sport.': 'Bei «Bewegen» zeigen die Balken die Farben deiner Sportarten, mit einer Legende darunter, wenn es mehr als eine Sportart gibt.',
  },
};
