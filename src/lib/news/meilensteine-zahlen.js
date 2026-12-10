// «Kilometer-Stein», «Höhenmeter-Jahr», «Stunden-Stein» (Noah «18» «20» «22» 09.12.2026, Thread «Alle Auswertungen mit allen Daten sicherstellen»)
export default {
  title: 'Three new stones: kilometres, climbing, hours',
  lead: 'Milestones counts all your rides and hours since the first entry, and the metres you climb this year, with the day at your pace.',
  points: [
    { text: '«Bike km in total»: a star every 5 000 km over all your rides, with «at your pace of the last 12 months: about …» for the next one', go: { href: '#/flow/milestones', steps: [], where: 'Milestones, the card «Bike km in total» (it needs rides).' } },
    { text: '«Climbing»: the metres you climbed this year, with the Everest (8 849 m) as stages: 1, 2, 3, 5, 8, 10 and 12 times', go: { href: '#/flow/milestones', steps: [], where: 'Milestones, the card «Climbing» (it needs rides with a climb).' } },
    { text: '«Hours in total»: a star for every 500 hours of movement since your first entry', go: { href: '#/flow/milestones', steps: [], where: 'Milestones, the card «Hours in total».' } },
  ],
  small: [{ box: 'new', text: 'Stars you have already earned get the day you really reached them' }],
  test: [
    'Open Milestones: the new cards «Bike km in total», «Climbing» and «Hours in total» are among the cards (on the phone under «Show all …»).',
    'The card «Bike km in total» says under the numbers on which day the next star is reached at your pace of the last 12 months.',
    'Open «Change numbers and stages»: the steps of the three new stones can be changed or hidden like all others.',
  ],
  since: [],
  de: {
    'Three new stones: kilometres, climbing, hours': 'Drei neue Meilensteine: Kilometer, Höhenmeter, Stunden',
    'Milestones counts all your rides and hours since the first entry, and the metres you climb this year, with the day at your pace.': 'Die Meilensteine zählen alle deine Fahrten und Stunden seit dem ersten Eintrag und die Höhenmeter dieses Jahres, mit dem Tag bei deinem Tempo.',
    '«Bike km in total»: a star every 5 000 km over all your rides, with «at your pace of the last 12 months: about …» for the next one': '«Velo-km insgesamt»: ein Stern alle 5\'000 km über alle deine Fahrten, mit «Bei deinem Tempo der letzten 12 Monate: etwa am …» für den nächsten',
    'Milestones, the card «Bike km in total» (it needs rides).': 'Meilensteine, die Karte «Velo-km insgesamt» (sie braucht Fahrten).',
    '«Climbing»: the metres you climbed this year, with the Everest (8 849 m) as stages: 1, 2, 3, 5, 8, 10 and 12 times': '«Höhenmeter»: die Höhenmeter dieses Jahres, mit dem Everest (8\'849 m) als Etappen: 1, 2, 3, 5, 8, 10 und 12 Mal',
    'Milestones, the card «Climbing» (it needs rides with a climb).': 'Meilensteine, die Karte «Höhenmeter» (sie braucht Fahrten mit Anstieg).',
    '«Hours in total»: a star for every 500 hours of movement since your first entry': '«Stunden insgesamt»: ein Stern für jede 500. Stunde Bewegung seit deinem ersten Eintrag',
    'Milestones, the card «Hours in total».': 'Meilensteine, die Karte «Stunden insgesamt».',
    'Stars you have already earned get the day you really reached them': 'Sterne, die du schon verdient hast, bekommen den Tag, an dem du sie wirklich erreicht hast',
    'Open Milestones: the new cards «Bike km in total», «Climbing» and «Hours in total» are among the cards (on the phone under «Show all …»).': 'Öffne Meilensteine: Die neuen Karten «Velo-km insgesamt», «Höhenmeter» und «Stunden insgesamt» sind unter den Karten (am Handy unter «Alle … zeigen»).',
    'The card «Bike km in total» says under the numbers on which day the next star is reached at your pace of the last 12 months.': 'Die Karte «Velo-km insgesamt» sagt unter den Zahlen, an welchem Tag der nächste Stern bei deinem Tempo der letzten 12 Monate erreicht ist.',
    'Open «Change numbers and stages»: the steps of the three new stones can be changed or hidden like all others.': 'Öffne «Zahlen und Stufen ändern»: Die Stufen der drei neuen Meilensteine lassen sich wie alle anderen ändern oder ausblenden.',
  },
};
