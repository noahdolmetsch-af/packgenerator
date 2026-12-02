// «App aus einem Guss» Paket «Kopf» (Noah «1-5a» 01.12.2026, Test «App aus einem Guss», F1 bis F3 und F11): der Kopf jeder Seite ist gleich gebaut
export default {
  title: 'Every page starts the same way',
  lead: 'One path line, a title that names the page, the title higher up on the phone, and the star on every page.',
  points: [
    { text: 'One path line above the title on every page: at most three steps, no word twice, the first step is the place of the side bar', go: { href: '#/pack/past', where: 'Any page below a place: «‹ Tours › Past tours» above the title.' } },
    { text: 'The star for your favourites sits right in the title line of every page that has its own address', go: { href: '#/trips', where: 'Any page: the star right of the title.' } },
    { text: 'Every page has its own title: «Kursblick» and the assistant name the view you are in, «Next adventure» is no longer «Adventure»', go: { href: '#/assistent', where: 'Assistant: the title says «Ask the app», «Help me plan» or «Ask Gemini».' } },
  ],
  small: [
    { box: 'nicer', text: '«Logbook» now belongs only to the improvement logbook: the tour page is «Tour book», the meditation page «Sessions»; the addresses stay', go: { href: '#/debrief/logbook', where: 'Tours › Look back › Tour book.' } },
    { box: 'nicer', text: 'Your daily checklist page is called «My daily list»', go: { href: '#/routine', where: 'Today › Routines.' } },
  ],
  test: ['Open Tours › Past tours: one line above the title, «‹ Tours › Past tours», no second line.', 'Open any page on the phone: the title starts right below the top bar, the star sits right of it.', 'Open Assistant, then «Help me plan»: the title and the browser tab say which view you are in.'],
  since: [],
  de: {
    'Every page starts the same way': 'Jede Seite beginnt gleich',
    'One path line, a title that names the page, the title higher up on the phone, and the star on every page.': 'Eine Pfadzeile, ein Titel, der die Seite nennt, am Handy der Titel weiter oben und der Stern auf jeder Seite.',
    'One path line above the title on every page: at most three steps, no word twice, the first step is the place of the side bar': 'Eine Pfadzeile über dem Titel auf jeder Seite: höchstens drei Stufen, kein Wort doppelt, die erste Stufe ist der Ort der Seitenleiste',
    'Any page below a place: «‹ Tours › Past tours» above the title.': 'Jede Seite unter einem Ort: «‹ Touren › Vergangene Touren» über dem Titel.',
    'The star for your favourites sits right in the title line of every page that has its own address': 'Der Stern für deine Favoriten sitzt auf jeder Seite mit eigener Adresse rechts in der Titelzeile',
    'Any page: the star right of the title.': 'Jede Seite: der Stern rechts vom Titel.',
    'Every page has its own title: «Kursblick» and the assistant name the view you are in, «Next adventure» is no longer «Adventure»': 'Jede Seite hat ihren eigenen Titel: Kursblick und der Assistent nennen die Ansicht, in der du bist, «Nächstes Abenteuer» heisst nicht mehr «Abenteuer»',
    'Assistant: the title says «Ask the app», «Help me plan» or «Ask Gemini».': 'Assistent: der Titel sagt «Frag die App», «Hilf mir planen» oder «Frag Gemini».',
    '«Logbook» now belongs only to the improvement logbook: the tour page is «Tour book», the meditation page «Sessions»; the addresses stay': '«Logbuch» gehört jetzt nur noch dem Verbesserungs-Logbuch: die Tourenseite heisst «Tourenbuch», die Meditationsseite «Sitzungen»; die Adressen bleiben',
    'Tours › Look back › Tour book.': 'Touren › Rückblick › Tourenbuch.',
    'Your daily checklist page is called «My daily list»': 'Deine Seite mit der täglichen Checkliste heisst «Meine Tagesliste»',
    'Today › Routines.': 'Heute › Routinen.',
    'Open Tours › Past tours: one line above the title, «‹ Tours › Past tours», no second line.': 'Öffne Touren › Vergangene Touren: eine Zeile über dem Titel, «‹ Touren › Vergangene Touren», keine zweite Zeile.',
    'Open any page on the phone: the title starts right below the top bar, the star sits right of it.': 'Öffne am Handy irgendeine Seite: der Titel beginnt gleich unter der oberen Leiste, der Stern sitzt rechts davon.',
    'Open Assistant, then «Help me plan»: the title and the browser tab say which view you are in.': 'Öffne den Assistenten, dann «Hilf mir planen»: der Titel und der Browser-Reiter sagen, in welcher Ansicht du bist.',
  },
};
