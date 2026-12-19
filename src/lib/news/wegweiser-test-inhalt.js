// «Wegweiser statt Katalog» PR 24: a test checks the content of every function (what for, steps, example, good to know). Nothing visible changes.
// Ohne Stelle: ein Test für Hilfetexte, an der App ändert sich nichts
export default {
  title: 'A check for the help texts',
  lead: 'Nothing changes in the app: a test now checks that every function says what it is for and how it works.',
  points: [
    {
      text: 'Every function has its «what for», at least two steps and an example; the few gaps are listed and may only shrink',
      go: null,
    },
  ],
  small: [],
  test: [
    'Open Trips › Dreams: «What you can do here» looks as before, each function with «Good to know».',
    'Open Me › Compass: the card looks as before too; nothing else has changed.',
  ],
  since: [],
  de: {
    'A check for the help texts': 'Eine Prüfung für die Hilfetexte',
    'Nothing changes in the app: a test now checks that every function says what it is for and how it works.': 'In der App ändert sich nichts: Ein Test prüft jetzt, dass jede Funktion sagt, wozu sie dient und wie sie geht.',
    'Every function has its «what for», at least two steps and an example; the few gaps are listed and may only shrink': 'Jede Funktion hat ihr «Wozu», mindestens zwei Schritte und ein Beispiel; die wenigen Lücken stehen auf einer Liste, die nur kürzer werden darf',
    'Open Trips › Dreams: «What you can do here» looks as before, each function with «Good to know».': 'Öffne Touren › Träume: «Was du hier tun kannst» sieht aus wie vorher, jede Funktion mit «Gut zu wissen».',
    'Open Me › Compass: the card looks as before too; nothing else has changed.': 'Öffne Ich › Kompass: auch dort sieht die Karte aus wie vorher; sonst hat sich nichts geändert.',
  },
};
