// Material einfacher, Schritt 4 (Noah «1-5a» 20.12.2026, Thread «Materialverwaltung einfacher machen»): «Material in Ordnung bringen»
export default {
  title: 'Put gear in order',
  lead: 'One helper asks only what is missing or unclear, one thing after the other: weight, category, long not along, still there. Every answer can be undone.',
  points: [
    { text: '«Put gear in order» in «…» takes the place of «Record weights», «Check items» and «Long not used»; the number says how much is missing', go: { href: '#/gear?tab=tidy', where: 'Gear › «…» › «Put gear in order».' } },
    { text: 'Weights first, then categories, then what was on no trip for a year («Still have it», «Stays at home», «Gone»), at the end what was never checked', go: { href: '#/gear?tab=tidy' } },
    { text: '«Later» puts a thing at the end; the line «… not weighed: weigh now» under the search starts the same helper', go: { href: '#/gear' } },
  ],
  test: [
    'Open Bikes and gear › Gear › «…» › «Put gear in order»: the first thing without a weight is shown. Type the grams and tap «Save and next», then «Undo»: the same thing is back in front.',
    'Tap «Later» until a question «Do you still have it?» comes; tap «Still have it»: the next thing comes, and «Undo» brings it back.',
  ],
  since: [],
  de: {
    'Put gear in order': 'Material in Ordnung bringen',
    'One helper asks only what is missing or unclear, one thing after the other: weight, category, long not along, still there. Every answer can be undone.': 'Eine Hilfe fragt nur, was fehlt oder unklar ist, ein Ding nach dem anderen: Gewicht, Kategorie, lange nicht dabei, noch da. Jede Antwort lässt sich rückgängig machen.',
    '«Put gear in order» in «…» takes the place of «Record weights», «Check items» and «Long not used»; the number says how much is missing': '«Material in Ordnung bringen» im «…» ersetzt «Gewichte erfassen», «Inventur» und «Lange nicht gebraucht»; die Zahl sagt, wie viel fehlt',
    'Gear › «…» › «Put gear in order».': 'Material › «…» › «Material in Ordnung bringen».',
    'Weights first, then categories, then what was on no trip for a year («Still have it», «Stays at home», «Gone»), at the end what was never checked': 'Zuerst die Gewichte, dann die Kategorien, dann was seit einem Jahr auf keiner Tour war («Noch da», «Bleibt zu Hause», «Weg»), am Schluss was noch nie geprüft wurde',
    '«Later» puts a thing at the end; the line «… not weighed: weigh now» under the search starts the same helper': '«Später» schiebt ein Ding ans Ende; die Zeile «… nicht gewogen: jetzt wiegen» unter der Suche startet dieselbe Hilfe',
    'Open Bikes and gear › Gear › «…» › «Put gear in order»: the first thing without a weight is shown. Type the grams and tap «Save and next», then «Undo»: the same thing is back in front.': 'Öffne Velos und Material › Material › «…» › «Material in Ordnung bringen»: Das erste Ding ohne Gewicht steht da. Tippe die Gramm und dann «Speichern und weiter», danach «Rückgängig»: Dasselbe Ding steht wieder vorne.',
    'Tap «Later» until a question «Do you still have it?» comes; tap «Still have it»: the next thing comes, and «Undo» brings it back.': 'Tippe «Später», bis die Frage «Hast du es noch?» kommt; tippe «Noch da»: Das nächste Ding kommt, und «Rückgängig» holt es zurück.',
  },
};
