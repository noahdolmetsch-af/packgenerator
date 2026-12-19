// Tour-Seite einer fertigen Tour: Hauptsache zuerst (Noah 24.11.2026 «1-5a», impeccable Touren, Punkt 3; Thread «Packen nach Taschen am Bike ausbauen»)
export default {
  title: 'Finished tour: the numbers first',
  lead: 'The page of a finished tour shows the numbers and the map right after the step bar.',
  points: [
    { text: 'One line «Rated · date · Change debrief ›» instead of the green card; no drawn hills without a photo', go: { href: '#/debrief' } },
    { text: 'The recipe is the first line of «Make something of it»; «All on one page / One at a time» is in the «…» menu; on a phone «Ride it again» stays at the bottom', go: { href: '#/debrief' } },
  ],
  test: ['Open a rated tour: under the step bar come one line, then the numbers and the map.', 'Open the «…» menu: «Show one part at a time» switches to tabs. On a phone the button «Ride it again» stays at the bottom.'],
  de: {
    'Finished tour: the numbers first': 'Fertige Tour: die Zahlen zuerst',
    'The page of a finished tour shows the numbers and the map right after the step bar.': 'Die Seite einer fertigen Tour zeigt die Zahlen und die Karte gleich nach der Schrittleiste.',
    'One line «Rated · date · Change debrief ›» instead of the green card; no drawn hills without a photo': 'Eine Zeile «Bewertet · Datum · Rückblick ändern ›» statt der grünen Karte; ohne Foto keine gemalten Hügel',
    'The recipe is the first line of «Make something of it»; «All on one page / One at a time» is in the «…» menu; on a phone «Ride it again» stays at the bottom': 'Das Rezept ist die erste Zeile von «Daraus machen»; «Alles auf einer Seite / Einzeln» steht im «…»-Menü; am Handy bleibt «Nochmal fahren» unten',
    'Open a rated tour: under the step bar come one line, then the numbers and the map.': 'Öffne eine bewertete Tour: unter der Schrittleiste steht eine Zeile, dann die Zahlen und die Karte.',
    'Open the «…» menu: «Show one part at a time» switches to tabs. On a phone the button «Ride it again» stays at the bottom.': 'Öffne das «…»-Menü: «Teile einzeln zeigen» schaltet auf Reiter. Am Handy bleibt der Knopf «Nochmal fahren» unten.',
  },
};
