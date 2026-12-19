// «Lange Listen» (Noah 30.11.2026 «2b», Notentest): recipes, past trips and the history show the newest first, the rest on a tap
export default {
  title: 'Long lists show the rest on a tap',
  lead: 'Recipes, past trips and the history no longer run for ten screens: the newest come first, a button shows the rest. A few long names now wrap instead of ending in dots.',
  points: [
    { text: 'Recipes (Kochen), past trips and the history show the first rows and «Show … more»', go: { href: '#/me/alltag/kochen', where: 'Open Free time › Kochen: below «All recipes» stand ten recipes and «Show … more»; a tap shows the rest.' } },
    { text: 'Long names in the weekly highlights and in a few charts wrap to a second line', go: null },
  ],
  small: [],
  test: [
    'Open Free time › Kochen: below «All recipes» stand ten recipes and «Show … more»; a tap shows the rest.',
    'Open Pack › Past trips on the phone: six trips, then «Show … more».',
    'Open Me › Data › History: four days, then «Show … more days»; after that «Load older values».',
  ],
  since: [],
  de: {
    'Long lists show the rest on a tap': 'Lange Listen zeigen den Rest auf Tipp',
    'Recipes, past trips and the history no longer run for ten screens: the newest come first, a button shows the rest. A few long names now wrap instead of ending in dots.': 'Rezepte, vergangene Touren und der Verlauf sind nicht mehr zehn Bildschirme lang: Die neusten kommen zuerst, ein Knopf zeigt den Rest. Ein paar lange Namen brechen jetzt um, statt mit Punkten zu enden.',
    'Recipes (Kochen), past trips and the history show the first rows and «Show … more»': 'Rezepte (Kochen), vergangene Touren und der Verlauf zeigen die ersten Zeilen und «… weitere zeigen»',
    'Long names in the weekly highlights and in a few charts wrap to a second line': 'Lange Namen in den Höhepunkten der Woche und in ein paar Diagrammen brechen in eine zweite Zeile um',
    'Open Free time › Kochen: below «All recipes» stand ten recipes and «Show … more»; a tap shows the rest.': 'Öffne Freie Zeit › Kochen: Unter «Alle Rezepte» stehen zehn Rezepte und «… weitere zeigen»; ein Tipp zeigt den Rest.',
    'Open Pack › Past trips on the phone: six trips, then «Show … more».': 'Öffne am Handy Packen › Vergangene Touren: sechs Touren, dann «… weitere zeigen».',
    'Open Me › Data › History: four days, then «Show … more days»; after that «Load older values».': 'Öffne Ich › Daten › Verlauf: vier Tage, dann «… weitere Tage zeigen»; danach «Ältere Werte laden».',
  },
};
