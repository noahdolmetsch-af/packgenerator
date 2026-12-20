// «Packvorlagen auffindbar» Schritt 5 (Noah «Ja, so umsetzen» 19.12.2026): Bausteine zeigt nur Bausteine, die Regeln stehen unter «Automatik», die Suche ordnet
export default {
  title: 'Building blocks calmer, rules under «Automatic»',
  lead: 'Building blocks now shows only your blocks with their items and weight. When a block comes along by itself is on its own chip «Automatic».',
  points: [
    { text: 'New chip «Automatic» under Templates: every rule (depending on the situation, bathing, night and stages, your own blocks), rules with an end, where the app knows the situation from', go: { href: '#/blocks/automatik' } },
    { text: 'Building blocks: one calm column without the rule lines; one line under «Depending on the situation» leads to Automatic', go: { href: '#/blocks', where: 'At the end of «Depending on the situation».' } },
    { text: 'The search: «Vorlage» and «Set» show Templates, New template, Building blocks and Automatic first; the note templates no longer get in the way', go: null },
  ],
  test: [
    'Open Bikes and gear › Templates › Building blocks: the rows show items and weight, no «comes along: …». Tap «Automatic ›» at the end of «Depending on the situation».',
    'On Automatic tap «Cold»: the rule opens as before. Then search «Vorlage»: Templates, New template, Building blocks and Automatic stand first.',
  ],
  since: [],
  de: {
    'Building blocks calmer, rules under «Automatic»': 'Bausteine ruhiger, Regeln unter «Automatik»',
    'Building blocks now shows only your blocks with their items and weight. When a block comes along by itself is on its own chip «Automatic».': 'Bausteine zeigt jetzt nur deine Bausteine mit ihren Teilen und dem Gewicht. Wann ein Baustein von selbst mitkommt, steht im eigenen Chip «Automatik».',
    'New chip «Automatic» under Templates: every rule (depending on the situation, bathing, night and stages, your own blocks), rules with an end, where the app knows the situation from': 'Neuer Chip «Automatik» unter Vorlagen: jede Regel (je nach Lage, Baden, Nacht und Stufen, deine eigenen Bausteine), Regeln mit Ende, woher die App die Lage kennt',
    'Building blocks: one calm column without the rule lines; one line under «Depending on the situation» leads to Automatic': 'Bausteine: eine ruhige Spalte ohne die Regel-Zeilen; eine Zeile unter «Je nach Lage» führt zu Automatik',
    'At the end of «Depending on the situation».': 'Am Ende von «Je nach Lage».',
    'The search: «Vorlage» and «Set» show Templates, New template, Building blocks and Automatic first; the note templates no longer get in the way': 'Die Suche: «Vorlage» und «Set» zeigen zuerst Vorlagen, Neue Vorlage, Bausteine und Automatik; die Notiz-Vorlagen stehen nicht mehr im Weg',
    'Open Bikes and gear › Templates › Building blocks: the rows show items and weight, no «comes along: …». Tap «Automatic ›» at the end of «Depending on the situation».': 'Öffne Velos und Material › Vorlagen › Bausteine: Die Zeilen zeigen Teile und Gewicht, kein «kommt mit: …». Tippe «Automatik ›» am Ende von «Je nach Lage».',
    'On Automatic tap «Cold»: the rule opens as before. Then search «Vorlage»: Templates, New template, Building blocks and Automatic stand first.': 'Tippe unter Automatik auf «Kälte»: Die Regel öffnet sich wie bisher. Dann suche «Vorlage»: Vorlagen, Neue Vorlage, Bausteine und Automatik stehen zuerst.',
  },
};
