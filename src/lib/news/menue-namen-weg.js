// «Menü klarer machen» (Noah «1-5a» 07.12.2026, «1a 2a 3a 4a», «alles in 1 PR»): Namen, Seitentitel wie ihr Reiter, «Hängt zusammen mit», Chips nur auf Reiter-Seiten, Tour in der Seitenleiste, «Stand»
export default {
  title: 'Clearer names, a line that says what goes together, the tour in the sidebar',
  lead: 'No more three «Week» in a row, every page is called like its tab, Trips pages say what they go with, and a computer shows the tour you are in.',
  points: [
    { text: 'Clearer names: Plan › Overview › This week, Analysis › Week in review and «Stand» instead of a second «Today»; every page is called like the tab that leads to it', go: { href: '#/week', where: 'Plan, the tabs at the top (on a computer: the sidebar).' } },
    { text: 'On the trip pages «Way to the goal», «Tour path» and «Food and water» the line above the title ends with «Goes with: …»; the line «Continue to» at the end of these pages is gone', go: { href: '#/trips/weg', where: 'Above the title of the page.' } },
    { text: 'On a computer the sidebar under «Trips» shows the tour you are in with its five steps, and the bar at the bottom says «Step 1 of 5»', go: { href: '#/trips', where: 'On a computer open a tour: the sidebar names it and its steps.' } },
  ],
  small: [
    { box: 'new', text: 'A page below a chip has the path line and no second row of chips' },
    { box: 'new', text: 'Old names still find the page in the search («Week», «Building blocks», «Milestones» …)' },
  ],
  test: [
    'Open Plan: the tabs read «Overview», «Training», «Notes», «Everyday»; under «Overview» the pages «This week», «My day», «Appointments». Open Analysis: the first tab says «Stand».',
    'Type «Bausteine» or «Meilensteine» in the search: the pages «Take along» and «Reached» come up.',
    'Open Trips › Way to the goal on the phone: above the title «Hängt zusammen mit:» with up to three links; at the end of the page there is no «Weiter zu».',
    'On a computer (1440 px wide) open a planned tour: under «Trips» in the sidebar stand «All trips», the name of the tour and its steps; the bar at the bottom says «Step 1 of 5».',
  ],
  ohneBild: 'The pictures of the pull request (phone, laptop, computer) show the new names, the new line and the sidebar.',
  since: [],
  de: {
    'Clearer names, a line that says what goes together, the tour in the sidebar': 'Klarere Namen, eine Zeile, die sagt, was zusammengehört, und die Tour in der Seitenleiste',
    'No more three «Week» in a row, every page is called like its tab, Trips pages say what they go with, and a computer shows the tour you are in.': 'Nicht mehr dreimal «Woche» hintereinander, jede Seite heisst wie ihr Reiter, Touren-Seiten sagen, wozu sie gehören, und der Computer zeigt die Tour, in der du bist.',
    'Clearer names: Plan › Overview › This week, Analysis › Week in review and «Stand» instead of a second «Today»; every page is called like the tab that leads to it': 'Klarere Namen: Woche › Übersicht › Diese Woche, Auswerten › Wochenblick und «Stand» statt eines zweiten «Heute»; jede Seite heisst wie der Reiter, der zu ihr führt',
    'Plan, the tabs at the top (on a computer: the sidebar).': 'Woche, die Reiter oben (am Computer: die Seitenleiste).',
    'On the trip pages «Way to the goal», «Tour path» and «Food and water» the line above the title ends with «Goes with: …»; the line «Continue to» at the end of these pages is gone': 'Auf den Seiten «Weg zum Ziel», «Tour-Pfad» und «Verpflegung und Wasser» endet die Zeile über dem Titel mit «Hängt zusammen mit: …»; die Zeile «Weiter zu» am Ende dieser Seiten fällt weg',
    'Above the title of the page.': 'Über dem Titel der Seite.',
    'On a computer the sidebar under «Trips» shows the tour you are in with its five steps, and the bar at the bottom says «Step 1 of 5»': 'Am Computer zeigt die Seitenleiste unter «Touren» die Tour, in der du bist, mit ihren fünf Schritten, und die Leiste unten sagt «Schritt 1 von 5»',
    'On a computer open a tour: the sidebar names it and its steps.': 'Am Computer eine Tour öffnen: Die Seitenleiste nennt sie und ihre Schritte.',
    'A page below a chip has the path line and no second row of chips': 'Eine Seite unter einem Chip hat die Pfadzeile und keine zweite Chipzeile',
    'Old names still find the page in the search («Week», «Building blocks», «Milestones» …)': 'Alte Namen finden die Seite in der Suche weiter («Woche», «Bausteine», «Meilensteine» …)',
    'Open Plan: the tabs read «Overview», «Training», «Notes», «Everyday»; under «Overview» the pages «This week», «My day», «Appointments». Open Analysis: the first tab says «Stand».': 'Öffne Woche: Die Reiter heissen «Übersicht», «Training», «Notizen», «Alltag»; unter «Übersicht» stehen die Seiten «Diese Woche», «Mein Tag», «Termine». Öffne Auswerten: Der erste Reiter heisst «Stand».',
    'Type «Bausteine» or «Meilensteine» in the search: the pages «Take along» and «Reached» come up.': 'Tippe «Bausteine» oder «Meilensteine» in die Suche: Die Seiten «Mitnehmen» und «Erreicht» erscheinen.',
    'Open Trips › Way to the goal on the phone: above the title «Hängt zusammen mit:» with up to three links; at the end of the page there is no «Weiter zu».': 'Öffne am Handy Touren › Weg zum Ziel: Über dem Titel steht «Hängt zusammen mit:» mit bis zu drei Links; am Ende der Seite steht kein «Weiter zu» mehr.',
    'On a computer (1440 px wide) open a planned tour: under «Trips» in the sidebar stand «All trips», the name of the tour and its steps; the bar at the bottom says «Step 1 of 5».': 'Am Computer (1440 px breit) eine geplante Tour öffnen: Unter «Touren» in der Seitenleiste stehen «Alle Touren», der Name der Tour und ihre Schritte; die Leiste unten sagt «Schritt 1 von 5».',
  },
};
