// Klicktest «Ganze Tour-Reise», Paket 4 (3.3): Doppeltes zusammenführen (Noah «a» 22.12.2026)
export default {
  title: 'Twice the same piece on the list: merge in one tap',
  lead: 'A copied list can hold the same piece twice, for example two reflective vests. A line on the packing page offers to merge them.',
  points: [
    { text: 'Pieces with the same name that stand twice on a tour list show one line «Reflective vest … twice on the list», with «Merge» and Undo', go: { href: '#/pack', where: 'A tour › Plan: the line under «Start with».' } },
    { text: 'The packed one stays; the other leaves only this list, never your gear', go: { href: '#/pack' } },
  ],
  small: [],
  test: [
    'Open a tour whose list holds the same piece twice (a list copied from the last trip): under «Start with» a line names the doubled pieces and offers «Merge».',
    'Tap «Merge»: each piece stands once, the packed one stays; «Undo» brings the list back.',
  ],
  since: [],
  ohneBild: 'The pictures show the owner\'s lists; they lie in the thread and not in the public repository.',
  de: {
    'Twice the same piece on the list: merge in one tap': 'Zweimal dasselbe Teil auf der Liste: mit einem Tipp zusammenführen',
    'A copied list can hold the same piece twice, for example two reflective vests. A line on the packing page offers to merge them.': 'Eine kopierte Liste kann dasselbe Teil zweimal enthalten, zum Beispiel zwei Reflexwesten. Eine Zeile auf der Packseite bietet an, sie zusammenzuführen.',
    'Pieces with the same name that stand twice on a tour list show one line «Reflective vest … twice on the list», with «Merge» and Undo': 'Teile mit demselben Namen, die zweimal auf einer Tourenliste stehen, zeigen eine Zeile «Reflexweste … doppelt auf der Liste», mit «Zusammenführen» und Rückgängig',
    'A tour › Plan: the line under «Start with».': 'Eine Tour › Planen: die Zeile unter «Start mit».',
    'The packed one stays; the other leaves only this list, never your gear': 'Das gepackte bleibt; das andere verlässt nur diese Liste, nie dein Material',
    'Open a tour whose list holds the same piece twice (a list copied from the last trip): under «Start with» a line names the doubled pieces and offers «Merge».': 'Öffne eine Tour, deren Liste dasselbe Teil zweimal enthält (eine Liste von der letzten Tour): Unter «Start mit» nennt eine Zeile die doppelten Teile und bietet «Zusammenführen» an.',
    'Tap «Merge»: each piece stands once, the packed one stays; «Undo» brings the list back.': 'Tippe «Zusammenführen»: Jedes Teil steht einmal, das gepackte bleibt; «Rückgängig» holt die Liste zurück.',
  },
};
