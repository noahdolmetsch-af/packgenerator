// «Rennen ruhiger» (Impeccable-Gesamttest 04.12.2026, Noah «1a 2a 3a», P-5): one help line, the body line under the next race
export default {
  title: 'Races page calmer',
  lead: 'One help line instead of two, and your body line stands under the next race, not before it.',
  points: [
    { text: 'Trips › Races: the second help line «How it works» is gone; its text stands in the «?» window as «Good to know». The race on top comes first.', go: { href: '#/race', steps: [{ text: 'Coming|races' }] } },
  ],
  test: [
    'Go to Trips › Races: under the title there is only the one closed line «What you can do here».',
    'Tap the «?» at the top: «Good to know» tells what a race is in the app and where the data comes from.',
  ],
  since: [],
  ohneBild: 'the page shows your own races and, when you have values, your body line; without them a fixed picture would show another page',
  de: {
    'Races page calmer': 'Rennen-Seite ruhiger',
    'One help line instead of two, and your body line stands under the next race, not before it.': 'Eine Hilfezeile statt zwei, und deine Körper-Zeile steht unter dem nächsten Rennen, nicht davor.',
    'Trips › Races: the second help line «How it works» is gone; its text stands in the «?» window as «Good to know». The race on top comes first.': 'Touren › Rennen: Die zweite Hilfezeile «So geht\'s» ist weg; ihr Text steht im «?»-Fenster als «Gut zu wissen». Das Rennen oben kommt zuerst.',
    'Go to Trips › Races: under the title there is only the one closed line «What you can do here».': 'Geh zu Touren › Rennen: Unter dem Titel steht nur noch die eine geschlossene Zeile «Was du hier tun kannst».',
    'Tap the «?» at the top: «Good to know» tells what a race is in the app and where the data comes from.': 'Tippe oben auf das «?»: «Gut zu wissen» sagt, was ein Rennen in der App ist und woher die Daten kommen.',
  },
};
