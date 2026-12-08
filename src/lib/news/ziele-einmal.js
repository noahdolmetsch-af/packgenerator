// «Ziele im Blick» stimmig (Gesamtklicktest Fund B5, 07.12.2026): jede Sportart mit Wochenziel steht einmal da, die zugeklappte Zeile sagt, wie viele dazugehören, die Seite zeigt gleich das Letzte
export default {
  title: 'Goals at a glance adds up',
  lead: 'Every goal now stands once on «Goals at a glance», and the number in the sentence matches the lines below it.',
  points: [
    { text: 'A sport with a goal for the week is listed once, as that goal, instead of twice with two different verdicts', go: { href: '#/flow/ziele', steps: [{ sel: '[data-ziele-abschnitt="week"]' }], where: 'Shows on «Goals at a glance» once you have a goal for the week.' } },
    { text: 'The closed line under «This week» now says how many more goals are on track, so «22 of 32» can be counted', go: { href: '#/flow/ziele', steps: [{ sel: '[data-ziele-ruhig]' }], where: 'Shows on «Goals at a glance» when some goals of your sports are on track and folded away.' } },
    { text: 'The page opens at once with what Heute has just read, and refreshes a moment later', go: { href: '#/flow/ziele', steps: [{ sel: '[data-ziele-satz]' }], where: 'Shows on «Goals at a glance» once at least one goal has a time frame.' } },
  ],
  small: [],
  test: [
    'Open Training › Goals with a goal for the week and the same sport in «My sports»: the sport appears once, as «… · goal of the week».',
    'Count the goals: the number after «of» in the sentence is the number of lines under it, plus the goals in the closed line «n more on track».',
    'Open «All goals» from Heute: the page shows its goals at once instead of «Reading your goals …».',
  ],
  since: [],
  de: {
    'Goals at a glance adds up': 'Ziele im Blick geht auf',
    'Every goal now stands once on «Goals at a glance», and the number in the sentence matches the lines below it.': 'Jedes Ziel steht jetzt einmal auf «Ziele im Blick», und die Zahl im Satz passt zu den Zeilen darunter.',
    'A sport with a goal for the week is listed once, as that goal, instead of twice with two different verdicts': 'Eine Sportart mit Wochenziel steht einmal da, als dieses Ziel, statt zweimal mit zwei verschiedenen Urteilen',
    'Shows on «Goals at a glance» once you have a goal for the week.': 'Erscheint auf «Ziele im Blick», sobald du ein Wochenziel hast.',
    'The closed line under «This week» now says how many more goals are on track, so «22 of 32» can be counted': 'Die zugeklappte Zeile unter «Diese Woche» sagt jetzt, wie viele weitere Ziele im Soll sind, so lässt sich «22 von 32» nachzählen',
    'Shows on «Goals at a glance» when some goals of your sports are on track and folded away.': 'Erscheint auf «Ziele im Blick», wenn Ziele deiner Sportarten im Soll sind und zugeklappt stehen.',
    'The page opens at once with what Heute has just read, and refreshes a moment later': 'Die Seite öffnet sofort mit dem, was Heute eben gelesen hat, und frischt einen Moment später auf',
    'Shows on «Goals at a glance» once at least one goal has a time frame.': 'Erscheint auf «Ziele im Blick», sobald mindestens ein Ziel einen Zeitraum hat.',
    'Open Training › Goals with a goal for the week and the same sport in «My sports»: the sport appears once, as «… · goal of the week».': 'Training › Ziele öffnen, mit einem Wochenziel und derselben Sportart in «Meine Sportarten»: die Sportart steht einmal da, als «… · Wochenziel».',
    'Count the goals: the number after «of» in the sentence is the number of lines under it, plus the goals in the closed line «n more on track».': 'Die Ziele zählen: die Zahl nach «von» im Satz ist die Zahl der Zeilen darunter, dazu die Ziele in der zugeklappten Zeile «n weitere im Soll».',
    'Open «All goals» from Heute: the page shows its goals at once instead of «Reading your goals …».': '«Alle Ziele» auf Heute öffnen: die Seite zeigt ihre Ziele sofort statt «Ich lese deine Ziele …».',
  },
};
