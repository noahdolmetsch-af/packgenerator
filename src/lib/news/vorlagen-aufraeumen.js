// «Aufräumen» bei den Vorlagen und «Velo und Taschen» (Noah «1-5a» 19.12.2026, Packvorlagen auffindbar)
export default {
  title: 'Tidy up templates and building blocks',
  lead: 'The Templates page now shows what makes your templates hard to read, and tidies it with one tap each. Items are never deleted, and every step has «Undo».',
  points: [
    { text: 'Under «Tidy up»: building blocks without a name get one, leftover blocks and test templates go, a block that holds other blocks is split, two almost equal templates become one', go: { href: '#/pack/templates', where: 'At the end of the Templates page, only when there is something to tidy.' } },
    { text: 'English descriptions: the app suggests a German one from the template (days, night, items); you take it or change it', go: null },
    { text: 'In a template the row «Bike and bags» holds the bike and its bags; «My setup» at the bike leads there', go: { href: '#/bikes?tab=rig' } },
  ],
  test: [
    'Open Bikes and gear › Templates and scroll to the end: «Tidy up» lists the suggestions. Tap one, then «Undo» in the message at the bottom: everything is as before.',
    'Open a template with a bike: the row «Bike and bags» shows the bike and the bags. Then Bikes › My setup: under the bag plan a link leads to the template.',
  ],
  since: [],
  de: {
    'Tidy up templates and building blocks': 'Vorlagen und Bausteine aufräumen',
    'The Templates page now shows what makes your templates hard to read, and tidies it with one tap each. Items are never deleted, and every step has «Undo».': 'Die Seite Vorlagen zeigt jetzt, was deine Vorlagen schwer lesbar macht, und räumt es mit je einem Tipp auf. Teile werden nie gelöscht, und jeder Schritt hat «Rückgängig».',
    'Under «Tidy up»: building blocks without a name get one, leftover blocks and test templates go, a block that holds other blocks is split, two almost equal templates become one': 'Unter «Aufräumen»: Bausteine ohne Namen bekommen einen, übrig gebliebene Bausteine und Test-Vorlagen gehen weg, ein Baustein aus anderen Bausteinen wird aufgeteilt, zwei fast gleiche Vorlagen werden eine',
    'English descriptions: the app suggests a German one from the template (days, night, items); you take it or change it': 'Englische Beschreibungen: Die App schlägt eine deutsche aus der Vorlage vor (Tage, Nacht, Teile); du übernimmst sie oder änderst sie',
    'In a template the row «Bike and bags» holds the bike and its bags; «My setup» at the bike leads there': 'In einer Vorlage hält die Zeile «Velo und Taschen» das Velo und seine Taschen; «Mein Setup» beim Velo führt dorthin',
    'At the end of the Templates page, only when there is something to tidy.': 'Am Ende der Seite Vorlagen, nur wenn es etwas aufzuräumen gibt.',
    'Open Bikes and gear › Templates and scroll to the end: «Tidy up» lists the suggestions. Tap one, then «Undo» in the message at the bottom: everything is as before.': 'Öffne Velos und Material › Vorlagen und scrolle ans Ende: «Aufräumen» listet die Vorschläge. Tippe einen an, dann «Rückgängig» in der Meldung unten: Alles ist wie vorher.',
    'Open a template with a bike: the row «Bike and bags» shows the bike and the bags. Then Bikes › My setup: under the bag plan a link leads to the template.': 'Öffne eine Vorlage mit Velo: Die Zeile «Velo und Taschen» zeigt das Velo und die Taschen. Dann Velos › Mein Setup: Unter dem Taschenplan führt ein Link zur Vorlage.',
  },
};
