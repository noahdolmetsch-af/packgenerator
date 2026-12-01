// «Auswerten › Woche kürzer» (Fund F-14 des täglichen impeccable-Laufs, 01.12.2026, Thread «Abhaken auf einen Blick verbessern»)
export default {
  title: 'Auswerten › Week is shorter',
  lead: 'The page «Week» is about a fifth as long: after the first card every card is one line you open with a tap.',
  points: [
    { text: 'Only «Your day and your week» stays open. Tick history, What stands out, Period and report and the Week in review are one line each; a tap opens them and the choice stays on your device', go: { href: '#/auswerten/woche', where: 'Auswerten › Week: tap a line.' } },
    { text: 'The row of chips under the title opens the line and jumps to the card', go: { href: '#/auswerten/woche', where: 'Auswerten › Week: tap «Week volume».' } },
  ],
  small: [],
  test: [
    'Open Auswerten › Week: under «Your day and your week» there are four lines with a short sentence each.',
    'Tap «Tick history»: the card opens. Reload the page: it stays open. Then tap the chip «Week volume» at the top: «Period and report» opens and the page jumps to the week volume.',
  ],
  since: [],
  de: {
    'Auswerten › Week is shorter': 'Auswerten › Woche ist kürzer',
    'The page «Week» is about a fifth as long: after the first card every card is one line you open with a tap.': 'Die Seite «Woche» ist etwa ein Fünftel so lang: nach der ersten Karte ist jede Karte eine Zeile, die du mit einem Tipp öffnest.',
    'Only «Your day and your week» stays open. Tick history, What stands out, Period and report and the Week in review are one line each; a tap opens them and the choice stays on your device': 'Offen bleibt nur «Dein Tag und deine Woche». Haken-Verlauf, Was auffällt, Zeitraum und Bericht und der Wochenrückblick sind je eine Zeile; ein Tipp öffnet sie und die Wahl bleibt auf deinem Gerät',
    'Auswerten › Week: tap a line.': 'Auswerten › Woche: tippe eine Zeile an.',
    'The row of chips under the title opens the line and jumps to the card': 'Die Chips unter dem Titel öffnen die Zeile und springen zur Karte',
    'Auswerten › Week: tap «Week volume».': 'Auswerten › Woche: tippe auf «Wochenpensum».',
    'Open Auswerten › Week: under «Your day and your week» there are four lines with a short sentence each.': 'Öffne Auswerten › Woche: unter «Dein Tag und deine Woche» stehen vier Zeilen mit je einem kurzen Satz.',
    'Tap «Tick history»: the card opens. Reload the page: it stays open. Then tap the chip «Week volume» at the top: «Period and report» opens and the page jumps to the week volume.': 'Tippe auf «Haken-Verlauf»: die Karte öffnet sich. Lade die Seite neu: sie bleibt offen. Tippe dann oben auf den Chip «Wochenpensum»: «Zeitraum und Bericht» öffnet sich und die Seite springt zum Wochenpensum.',
  },
};
