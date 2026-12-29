// «Haken-Verlauf» besser erreichbar und antippbar (Noah 29.12.2026 «alle Funde», Impeccable-Test Wochenblick › Haken-Verlauf, 1a 2a 3a 4a)
export default {
  title: 'The tick history is easier to reach',
  lead: 'On Auswerten › Wochenblick the «Haken-Verlauf» stands right under the five numbers, and a tap on a row shows what you ticked on that day.',
  points: [
    { text: '«Haken-Verlauf» is the first card of «More on it», no longer after twenty cards', go: { href: '#/auswerten/woche?teil=verlauf', where: 'On Auswerten › Wochenblick choose «Mehr», or open the link: it jumps to the card.' } },
    { text: 'The period (10 days to a year) stands inside the card, under its title', go: { href: '#/auswerten/woche?teil=verlauf', where: 'In the card «Haken-Verlauf», under the title.' } },
    { text: 'A tap on a row of the grid shows the ticks of that day (or week) right under the row, with the «…» of each line', go: { href: '#/auswerten/woche?teil=verlauf', where: 'In the grid of «Haken-Verlauf» tap a row at a green field.' } },
  ],
  small: [
    { box: 'new', text: 'The 30 days name the month above the Monday numbers, and the weeks say what the shade means', go: null },
    { box: 'new', text: 'The self-test is one quiet line: «Selbsttest vom 29. Dez.: alles stimmt. Nochmal prüfen»', go: null },
    { box: 'new', text: 'The jump to the card waits until the page has loaded, so it no longer lands too early', go: null },
  ],
  test: ['Open Auswerten › Wochenblick, choose «Mehr» and find «Haken-Verlauf» right under the five numbers.', 'Tap a row of the grid at a green field and read the ticks under it, then tap «Schliessen».'],
  since: [],
  de: {
    'On Auswerten › Wochenblick choose «Mehr», or open the link: it jumps to the card.': 'Wähle in Auswerten › Wochenblick «Mehr» oder öffne den Link: er springt zur Karte.',
    'In the card «Haken-Verlauf», under the title.': 'In der Karte «Haken-Verlauf», unter dem Titel.',
    'In the grid of «Haken-Verlauf» tap a row at a green field.': 'Tippe im Raster des «Haken-Verlaufs» bei einem grünen Feld auf eine Zeile.',
    'The tick history is easier to reach': 'Der Haken-Verlauf ist leichter zu erreichen',
    'On Auswerten › Wochenblick the «Haken-Verlauf» stands right under the five numbers, and a tap on a row shows what you ticked on that day.': 'In Auswerten › Wochenblick steht der «Haken-Verlauf» gleich unter den fünf Zahlen, und ein Tipp auf eine Zeile zeigt, was du an dem Tag abgehakt hast.',
    '«Haken-Verlauf» is the first card of «More on it», no longer after twenty cards': 'Der «Haken-Verlauf» ist die erste Karte von «Mehr dazu», nicht mehr nach zwanzig Karten',
    'The period (10 days to a year) stands inside the card, under its title': 'Der Zeitraum (10 Tage bis Jahr) steht in der Karte, unter ihrem Titel',
    'A tap on a row of the grid shows the ticks of that day (or week) right under the row, with the «…» of each line': 'Ein Tipp auf eine Zeile des Rasters zeigt die Haken dieses Tages (oder dieser Woche) gleich unter der Zeile, mit dem «…» jeder Zeile',
    'The 30 days name the month above the Monday numbers, and the weeks say what the shade means': 'Die 30 Tage nennen den Monat über den Montagszahlen, und bei den Wochen steht, was die Schattierung heisst',
    'The self-test is one quiet line: «Selbsttest vom 29. Dez.: alles stimmt. Nochmal prüfen»': 'Der Selbsttest ist eine ruhige Zeile: «Selbsttest vom 29. Dez.: alles stimmt. Nochmal prüfen»',
    'The jump to the card waits until the page has loaded, so it no longer lands too early': 'Der Sprung zur Karte wartet, bis die Seite geladen ist, und landet nicht mehr zu früh',
    'Open Auswerten › Wochenblick, choose «Mehr» and find «Haken-Verlauf» right under the five numbers.': 'Öffne Auswerten › Wochenblick, wähle «Mehr» und finde «Haken-Verlauf» gleich unter den fünf Zahlen.',
    'Tap a row of the grid at a green field and read the ticks under it, then tap «Schliessen».': 'Tippe im Raster bei einem grünen Feld auf eine Zeile, lies die Haken darunter und tippe dann auf «Schliessen».',
  },
};
