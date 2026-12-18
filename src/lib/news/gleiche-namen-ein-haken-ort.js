// «Ruht am längsten» zählt zwei Aktivitäten mit demselben Namen als eine (Noah 29.11.2026, Meldung «Gym: 10 Tage her», Thread «Abhaken auf einen Blick verbessern»)
export default {
  title: 'Two activities with the same name count as one',
  lead: 'The line «Rests longest» and the sentence after a tick no longer treat two activities with the same name (for example two «Gym») as two.',
  points: [
    { text: 'On Auswerten › Woche, «Rests longest» now counts a tick on any of the activities with the same name', go: { href: '#/auswerten/woche', steps: [{ sel: '[data-tagwoche]' }], where: 'Auswerten › Woche, card «Your day and your week»: shows once the week has ticks.' } },
  ],
  small: [{ box: 'new', text: 'Nothing is merged or deleted: you can still merge two activities under «Merge?» on Active.' }],
  test: [
    'Open Auswerten › Woche: if you have two activities with the same name, «Rests longest» no longer names the one you stopped using.',
    'Tick one of them today and look at the sentence after the tick: it counts the days of both.',
  ],
  since: [],
  de: {
    'Auswerten › Woche, card «Your day and your week»: shows once the week has ticks.': 'Auswerten › Woche, Karte «Dein Tag und deine Woche»: erscheint, sobald die Woche Haken hat.',
    'Two activities with the same name count as one': 'Zwei Aktivitäten mit demselben Namen zählen als eine',
    'The line «Rests longest» and the sentence after a tick no longer treat two activities with the same name (for example two «Gym») as two.': 'Die Zeile «Ruht am längsten» und der Satz nach dem Haken behandeln zwei Aktivitäten mit demselben Namen (zum Beispiel zweimal «Gym») nicht mehr als zwei.',
    'On Auswerten › Woche, «Rests longest» now counts a tick on any of the activities with the same name': 'In Auswerten › Woche zählt «Ruht am längsten» jetzt einen Haken auf einer der Aktivitäten mit demselben Namen',
    'Nothing is merged or deleted: you can still merge two activities under «Merge?» on Active.': 'Nichts wird zusammengelegt oder gelöscht: zwei Aktivitäten kannst du weiterhin auf Aktiv unter «Zusammenlegen?» zusammenlegen.',
    'Open Auswerten › Woche: if you have two activities with the same name, «Rests longest» no longer names the one you stopped using.': 'Öffne Auswerten › Woche: hast du zwei Aktivitäten mit demselben Namen, nennt «Ruht am längsten» nicht mehr die, die du nicht mehr benutzt.',
    'Tick one of them today and look at the sentence after the tick: it counts the days of both.': 'Hake heute eine davon ab und lies den Satz nach dem Haken: er zählt die Tage von beiden.',
  },
};
