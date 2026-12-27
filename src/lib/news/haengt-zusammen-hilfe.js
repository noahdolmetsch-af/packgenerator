// Impeccable-Test «Touren» 24.12.2026 (Noah «1-5a», Punkt 1): «Hängt zusammen mit» zieht ins «?»-Fenster, der Titel steigt am Handy
export default {
  title: 'Trips pages: the title rises, related pages sit in the help window',
  lead: 'On trips pages the line «Goes with» no longer stands above the title. The same pages are chips in the «?» window, and «Next» at the end of the page is back.',
  points: [
    { text: 'The page title of a trips page stands higher on the phone: the line «Goes with» is gone from above it', go: { href: '#/trips/weg', where: 'Trips › Route to the goal: title right under the path line.' } },
    { text: 'The pages that belong to this one are chips in the «?» window, under «Goes with»', go: { href: '#/trips/weg', where: 'Tap «?» in the page head.' } },
  ],
  small: [{ box: 'fixed', text: 'Trips pages: «Goes with» moves into the «?» window' }],
  test: [
    'Open Trips › Route to the goal on a phone: under the path line comes the title at once, no line «Goes with» above it.',
    'Tap «?»: the window shows «Goes with» with chips; a tap on a chip opens that page and closes the window.',
  ],
  since: [],
  de: {
    'Trips pages: the title rises, related pages sit in the help window': 'Touren-Seiten: Der Titel rückt hoch, was dazugehört steht im Hilfefenster',
    'On trips pages the line «Goes with» no longer stands above the title. The same pages are chips in the «?» window, and «Next» at the end of the page is back.': 'Auf Touren-Seiten steht die Zeile «Hängt zusammen mit» nicht mehr über dem Titel. Dieselben Seiten sind Chips im «?»-Fenster, und «Weiter zu» am Seitenende ist wieder da.',
    'The page title of a trips page stands higher on the phone: the line «Goes with» is gone from above it': 'Der Titel einer Touren-Seite steht am Handy höher: Die Zeile «Hängt zusammen mit» über ihm ist weg',
    'Trips › Route to the goal: title right under the path line.': 'Touren › Weg zum Ziel: Der Titel steht gleich unter der Pfadzeile.',
    'The pages that belong to this one are chips in the «?» window, under «Goes with»': 'Die Seiten, die dazugehören, sind Chips im «?»-Fenster unter «Hängt zusammen mit»',
    'Tap «?» in the page head.': 'Tippe im Seitenkopf auf «?».',
    'Trips pages: «Goes with» moves into the «?» window': 'Touren-Seiten: «Hängt zusammen mit» zieht ins «?»-Fenster',
    'Open Trips › Route to the goal on a phone: under the path line comes the title at once, no line «Goes with» above it.': 'Öffne Touren › Weg zum Ziel am Handy: Unter der Pfadzeile kommt gleich der Titel, keine Zeile «Hängt zusammen mit» darüber.',
    'Tap «?»: the window shows «Goes with» with chips; a tap on a chip opens that page and closes the window.': 'Tippe auf «?»: Das Fenster zeigt «Hängt zusammen mit» mit Chips; ein Tipp auf einen Chip öffnet die Seite und schliesst das Fenster.',
  },
};
