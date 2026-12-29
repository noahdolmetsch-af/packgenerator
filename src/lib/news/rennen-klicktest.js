// «La Gloria live durchgeklickt» (Noah 29.12.2026 «löse alle probleme», Thread «La-Gloria-Rennplanung live durchklicken»): Paket 1, Texte und kleine Reparaturen am Rennen.
export default {
  title: 'The race pages say what is true',
  lead: 'A race no longer offers another start day, a riding day of 21 hours no longer tells you to drink 28 litres, and the page «On the way» waits for the start.',
  points: [
    {
      text: 'A race with a fixed date no longer offers «Take as the start day» on its tour page',
      go: { href: '#/race' },
    },
    {
      text: 'A riding day that is too long (over 16 hours) says «give the tour more days» instead of food and drink for 21 hours',
      go: { href: '#/pack' },
    },
    {
      text: '«On the way» before the start counts from the start («planned around Fri 14:00»), not from this minute, and says so',
      go: { href: '#/race' },
    },
    {
      text: 'In «Only hotels» a night without a known hotel says «Hotel: none known yet» instead of «Bivy on the way»',
      go: { href: '#/race' },
    },
  ],
  small: [
    { box: 'new', text: 'The rehearsal says «was due» once its date has passed; «1 week» instead of «1 weeks»; «Still 10 days to the start»' },
    { box: 'new', text: 'Maps kept offline show the ones of this tour first and mark the others; «on this device» instead of «on this phone»' },
    { box: 'new', text: 'The comparison of two rigs lists the races first, then the other trips' },
    { box: 'new', text: 'A forecast more than 5 days out says it is still uncertain' },
    { box: 'new', text: 'Climbs: «foot» is now «bottom at …», and the big number of «hardest» is named the difficulty' },
  ],
  test: [
    'Open a race with a start date and read its tour page: there is no «Best day in the next week» and no «Take as the start day».',
    'Open a race tour of two days with a very long route: «Per riding day …» is replaced by «One riding day of about … h is too long».',
    'Open the race, tab «On the way», before the start: a line says the times count from the start.',
  ],
  since: [],
  de: {
    'The race pages say what is true': 'Die Rennen-Seiten sagen, was stimmt',
    'A race no longer offers another start day, a riding day of 21 hours no longer tells you to drink 28 litres, and the page «On the way» waits for the start.': 'Ein Rennen bietet keinen anderen Starttag mehr an, ein Fahrtag von 21 Stunden verlangt nicht mehr 28 Liter Trinken, und «Unterwegs» wartet auf den Start.',
    'A race with a fixed date no longer offers «Take as the start day» on its tour page': 'Ein Rennen mit festem Datum bietet auf seiner Tour-Seite kein «Als Starttag übernehmen» mehr an',
    'A riding day that is too long (over 16 hours) says «give the tour more days» instead of food and drink for 21 hours': 'Ein zu langer Fahrtag (über 16 Stunden) sagt «Gib der Tour mehr Tage» statt Essen und Trinken für 21 Stunden',
    '«On the way» before the start counts from the start («planned around Fri 14:00»), not from this minute, and says so': '«Unterwegs» rechnet vor dem Start ab dem Start («geplant um Fr 14:00»), nicht ab dieser Minute, und sagt es',
    'In «Only hotels» a night without a known hotel says «Hotel: none known yet» instead of «Bivy on the way»': 'In «Nur Hotel» sagt eine Nacht ohne bekanntes Hotel «Hotel: noch keins bekannt» statt «Biwak unterwegs»',
    'The rehearsal says «was due» once its date has passed; «1 week» instead of «1 weeks»; «Still 10 days to the start»': 'Die Hauptprobe sagt «Probe war bis», sobald das Datum vorbei ist; «1 Woche» statt «1 Wochen»; «Noch 10 Tage bis zum Start»',
    'Maps kept offline show the ones of this tour first and mark the others; «on this device» instead of «on this phone»': 'Offline gespeicherte Karten zeigen die dieser Tour zuerst und kennzeichnen die anderen; «auf diesem Gerät» statt «auf diesem Handy»',
    'The comparison of two rigs lists the races first, then the other trips': 'Der Vergleich zweier Ausrüstungen listet zuerst die Rennen, dann die anderen Touren',
    'A forecast more than 5 days out says it is still uncertain': 'Eine Vorhersage mehr als 5 Tage voraus sagt, dass sie noch unsicher ist',
    'Climbs: «foot» is now «bottom at …», and the big number of «hardest» is named the difficulty': 'Anstiege: «Fuss» heisst jetzt «unten um …», und die grosse Zahl bei «schwerster» ist als Schwierigkeit benannt',
    'Open a race with a start date and read its tour page: there is no «Best day in the next week» and no «Take as the start day».': 'Ein Rennen mit Startdatum öffnen und seine Tour-Seite lesen: Es gibt kein «Bester Tag der nächsten Woche» und kein «Als Starttag übernehmen».',
    'Open a race tour of two days with a very long route: «Per riding day …» is replaced by «One riding day of about … h is too long».': 'Eine Rennen-Tour mit zwei Tagen und sehr langer Strecke öffnen: «Pro Fahrtag …» ist ersetzt durch «Ein Fahrtag von etwa … Stunden ist zu lang».',
    'Open the race, tab «On the way», before the start: a line says the times count from the start.': 'Das Rennen öffnen, Reiter «Unterwegs», vor dem Start: Eine Zeile sagt, dass die Zeiten ab dem Start zählen.',
  },
};
