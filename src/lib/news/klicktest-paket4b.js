// Klicktest «Ganze Tour-Reise», Paket 4 (zweiter Teil, Schritt 1): der Rückblick beginnt mit der Frage (Noah 21.12.2026 «einverstanden mit allem 1-5»)
export default {
  title: 'The debrief starts with the question',
  lead: 'While you fill in a debrief, the first thing on the page is the question; the two big cards «See the tour page» and the trip trace come once it is saved.',
  points: [
    { text: 'The debrief page opens with «How was the ride?» instead of two big cards; the tour page and the trip trace follow after saving', go: { href: '#/debrief', where: 'A trip › Debrief, before you save it.' } },
  ],
  small: [],
  test: [
    'Open the debrief of a trip you have not saved yet: right under the head stands the question, no big card «See the tour page».',
    'Save the debrief: the card «See the tour page» and the trip trace appear.',
  ],
  since: [],
  ohneBild: 'The pictures need the owner\'s trips and debriefs; they lie in the thread and not in the public repository.',
  de: {
    'The debrief starts with the question': 'Der Rückblick beginnt mit der Frage',
    'While you fill in a debrief, the first thing on the page is the question; the two big cards «See the tour page» and the trip trace come once it is saved.': 'Solange du einen Rückblick ausfüllst, steht zuerst die Frage auf der Seite; die beiden grossen Karten «Tour-Seite ansehen» und die Reise-Spur kommen, sobald er gespeichert ist.',
    'The debrief page opens with «How was the ride?» instead of two big cards; the tour page and the trip trace follow after saving': 'Der Rückblick beginnt mit «Wie war die Fahrt?» statt mit zwei grossen Karten; Tour-Seite und Reise-Spur folgen nach dem Speichern',
    'A trip › Debrief, before you save it.': 'Eine Tour › Rückblick, vor dem Speichern.',
    'Open the debrief of a trip you have not saved yet: right under the head stands the question, no big card «See the tour page».': 'Öffne den Rückblick einer Tour, den du noch nicht gespeichert hast: Direkt unter dem Kopf steht die Frage, keine grosse Karte «Tour-Seite ansehen».',
    'Save the debrief: the card «See the tour page» and the trip trace appear.': 'Speichere den Rückblick: Die Karte «Tour-Seite ansehen» und die Reise-Spur erscheinen.',
  },
};
