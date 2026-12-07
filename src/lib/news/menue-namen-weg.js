// «Menü klarer machen» (Noah «1-5a» 07.12.2026, «1a 2a 3a 4a», «alles in 1 PR»): Namen, Seitentitel wie ihr Reiter, «Hängt zusammen mit», Chips nur auf Reiter-Seiten
export default {
  title: 'Clearer names and one line that says where a page belongs',
  lead: 'No more three «Week» in a row, every page is called like its tab, and on Trips pages the line above the title says what the page goes with.',
  points: [
    { text: 'Plan › Overview › This week: the first tab of Plan is called «Overview», its first page «This week»', go: { href: '#/week', where: 'Plan, the tabs at the top (on a computer: the sidebar).' } },
    { text: 'Analysis › Week in review: the tab and its first page have the same new name', go: { href: '#/auswerten/woche', where: 'Analysis, the tab «Week in review».' } },
    { text: 'On the trip pages «Way to the goal», «Tour path» and «Food and water» the line above the title ends with «Goes with: …»; the line «Continue to» at the end of these pages is gone', go: { href: '#/trips/weg', where: 'Above the title of the page.' } },
  ],
  small: [
    { box: 'new', text: 'A page below a chip has the path line and no second row of chips' },
    { box: 'new', text: 'Old names still find the page in the search («Week», «Building blocks», «Milestones» …)' },
  ],
  test: [
    'Open Plan: the tabs read «Overview», «Training», «Notes», «Everyday»; under «Overview» the pages «This week», «My day», «Appointments».',
    'Type «Bausteine» or «Meilensteine» in the search: the pages «Take along» and «Reached» come up.',
    'Open Trips › Way to the goal on the phone: above the title «Hängt zusammen mit:» with up to three links; at the end of the page there is no «Weiter zu».',
  ],
  ohneBild: 'The pictures of the pull request (phone, laptop, computer) show the new names and the new line.',
  since: [],
  de: {
    'Clearer names and one line that says where a page belongs': 'Klarere Namen und eine Zeile, die sagt, wozu eine Seite gehört',
    'No more three «Week» in a row, every page is called like its tab, and on Trips pages the line above the title says what the page goes with.': 'Nicht mehr dreimal «Woche» hintereinander, jede Seite heisst wie ihr Reiter, und auf Touren-Seiten sagt die Zeile über dem Titel, wozu die Seite gehört.',
    'Plan › Overview › This week: the first tab of Plan is called «Overview», its first page «This week»': 'Woche › Übersicht › Diese Woche: Der erste Reiter der Woche heisst «Übersicht», seine erste Seite «Diese Woche»',
    'Plan, the tabs at the top (on a computer: the sidebar).': 'Woche, die Reiter oben (am Computer: die Seitenleiste).',
    'Analysis › Week in review: the tab and its first page have the same new name': 'Auswerten › Wochenblick: Der Reiter und seine erste Seite haben denselben neuen Namen',
    'Analysis, the tab «Week in review».': 'Auswerten, der Reiter «Wochenblick».',
    'On the trip pages «Way to the goal», «Tour path» and «Food and water» the line above the title ends with «Goes with: …»; the line «Continue to» at the end of these pages is gone': 'Auf den Seiten «Weg zum Ziel», «Tour-Pfad» und «Verpflegung und Wasser» endet die Zeile über dem Titel mit «Hängt zusammen mit: …»; die Zeile «Weiter zu» am Ende dieser Seiten fällt weg',
    'Above the title of the page.': 'Über dem Titel der Seite.',
    'A page below a chip has the path line and no second row of chips': 'Eine Seite unter einem Chip hat die Pfadzeile und keine zweite Chipzeile',
    'Old names still find the page in the search («Week», «Building blocks», «Milestones» …)': 'Alte Namen finden die Seite in der Suche weiter («Woche», «Bausteine», «Meilensteine» …)',
    'Open Plan: the tabs read «Overview», «Training», «Notes», «Everyday»; under «Overview» the pages «This week», «My day», «Appointments».': 'Öffne Woche: Die Reiter heissen «Übersicht», «Training», «Notizen», «Alltag»; unter «Übersicht» stehen die Seiten «Diese Woche», «Mein Tag», «Termine».',
    'Type «Bausteine» or «Meilensteine» in the search: the pages «Take along» and «Reached» come up.': 'Tippe «Bausteine» oder «Meilensteine» in die Suche: Die Seiten «Mitnehmen» und «Erreicht» erscheinen.',
    'Open Trips › Way to the goal on the phone: above the title «Hängt zusammen mit:» with up to three links; at the end of the page there is no «Weiter zu».': 'Öffne am Handy Touren › Weg zum Ziel: Über dem Titel steht «Hängt zusammen mit:» mit bis zu drei Links; am Ende der Seite steht kein «Weiter zu» mehr.',
  },
};
