// «Deine Woche als Geschichte» (Noah «1-5a» 19.12.2026, Thread «User Experience mutiger und unkonventioneller machen», docs/decisions/wochengeschichte.md)
export default {
  title: 'Your week as a story: five pictures instead of numbers',
  lead: 'A trial: on Sunday evening your week comes as pictures to tap through, like the year story. At the end you choose what you take along into next week.',
  since: ['f.wochengeschichte'],
  points: [
    { text: 'Your week, outdoors, your trip and what does you good (with how sure), one picture each', go: { href: '#/auswerten/woche', where: 'Auswerten › Woche, under the title of the week: «Your week as a story».' } },
    { text: 'On Sunday from 17:00 the week card on Today has one line that opens it', go: { href: '#/' } },
    { text: 'The last picture asks «What do you take along?»: one goal for next week, or plan it right away; the switch is under Me › Appearance › To try out', go: { href: '#/me/look' } },
  ],
  test: [
    'Open Auswerten › Woche and tap «Your week as a story» under the title: the first picture shows hours, km and sessions of the week.',
    'Tap on the right or swipe: outdoors (or the days in motion), the trip of the week, what does you good, and at the end «What do you take along?».',
    'Write a goal on the last picture and tap «Keep», then «Back to the review»: the goal stands under next week in «My note and my goal».',
  ],
  de: {
    'Your week as a story: five pictures instead of numbers': 'Deine Woche als Geschichte: fünf Bilder statt Zahlen',
    'A trial: on Sunday evening your week comes as pictures to tap through, like the year story. At the end you choose what you take along into next week.':
      'Zum Ausprobieren: Am Sonntagabend kommt deine Woche als Bilder zum Durchtippen, wie die Jahres-Geschichte. Am Schluss wählst du, was du in die nächste Woche mitnimmst.',
    'Your week, outdoors, your trip and what does you good (with how sure), one picture each': 'Deine Woche, draussen, deine Tour und was dir guttut (mit wie sicher), je ein Bild',
    'Auswerten › Woche, under the title of the week: «Your week as a story».': 'Auswerten › Woche, unter dem Titel der Woche: «Deine Woche als Geschichte».',
    'On Sunday from 17:00 the week card on Today has one line that opens it': 'Am Sonntag ab 17 Uhr hat die Wochenkarte auf Heute eine Zeile, die sie öffnet',
    'The last picture asks «What do you take along?»: one goal for next week, or plan it right away; the switch is under Me › Appearance › To try out':
      'Das letzte Bild fragt «Was nimmst du mit?»: ein Ziel für nächste Woche, oder gleich planen; der Schalter steht unter Ich › Darstellung › Zum Ausprobieren',
    'Open Auswerten › Woche and tap «Your week as a story» under the title: the first picture shows hours, km and sessions of the week.':
      'Öffne Auswerten › Woche und tippe unter dem Titel «Deine Woche als Geschichte»: Das erste Bild zeigt Stunden, km und Einheiten der Woche.',
    'Tap on the right or swipe: outdoors (or the days in motion), the trip of the week, what does you good, and at the end «What do you take along?».':
      'Tippe rechts oder wische: draussen (oder die Tage in Bewegung), die Tour der Woche, was dir guttut, und am Schluss «Was nimmst du mit?».',
    'Write a goal on the last picture and tap «Keep», then «Back to the review»: the goal stands under next week in «My note and my goal».':
      'Schreibe auf dem letzten Bild ein Ziel und tippe «Merken», dann «Zurück zum Wochenblick»: Das Ziel steht bei der nächsten Woche unter «Meine Notiz und mein Ziel».',
  },
};
