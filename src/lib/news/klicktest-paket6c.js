// Klicktest «Ganze Tour-Reise» 4.2: Tipps aus importierten Listen einmal pro Tasche, mit Quelle, «Auf Deutsch» (Noah 22.12.2026)
export default {
  title: 'The same tip once, with its source, and in German',
  lead: 'Tips from imported lists no longer repeat under every row: they stand once under the bag, and a button translates them.',
  points: [
    { text: 'On the packing list, the same tip (for example «Too much food, powder and gels …») stands once under the bag, with its source («From Hope 1000 · 2025») and the pieces it is for', go: { href: '#/pack', where: 'Packing list › the open bag: the quiet line under the rows.' } },
    { text: 'A button «To German» translates an English tip on your device and keeps the German text; where the browser cannot translate, there is no button', go: { href: '#/pack' } },
  ],
  small: [],
  test: [
    'Open the packing list of a tour whose pieces carry the same English tip (Gel, Snack, Powder): the sentence stands once under the bag, with the source and the names, not under each row.',
    'Tap «To German» (in Chrome on a computer or a recent phone): the tip is German from then on, also on the next tour. Without a translator in the browser the button is missing and the tip stays English.',
  ],
  since: [],
  ohneBild: 'The pictures show the owner\'s own list; they lie in the thread and not in the public repository.',
  de: {
    'The same tip once, with its source, and in German': 'Derselbe Tipp einmal, mit Quelle, und auf Deutsch',
    'Tips from imported lists no longer repeat under every row: they stand once under the bag, and a button translates them.': 'Tipps aus importierten Listen wiederholen sich nicht mehr unter jeder Zeile: Sie stehen einmal unter der Tasche, und ein Knopf übersetzt sie.',
    'On the packing list, the same tip (for example «Too much food, powder and gels …») stands once under the bag, with its source («From Hope 1000 · 2025») and the pieces it is for': 'Auf der Packliste steht derselbe Tipp (zum Beispiel «Too much food, powder and gels …») einmal unter der Tasche, mit seiner Quelle («Aus Hope 1000 · 2025») und den Teilen, für die er gilt',
    'Packing list › the open bag: the quiet line under the rows.': 'Packliste › die offene Tasche: die ruhige Zeile unter den Zeilen.',
    'A button «To German» translates an English tip on your device and keeps the German text; where the browser cannot translate, there is no button': 'Ein Knopf «Auf Deutsch» übersetzt einen englischen Tipp auf deinem Gerät und behält den deutschen Text; wo der Browser nicht übersetzen kann, gibt es keinen Knopf',
    'Open the packing list of a tour whose pieces carry the same English tip (Gel, Snack, Powder): the sentence stands once under the bag, with the source and the names, not under each row.': 'Öffne die Packliste einer Tour, bei der mehrere Teile denselben englischen Tipp tragen (Gel, Snack, Pulver): Der Satz steht einmal unter der Tasche, mit Quelle und Namen, nicht unter jeder Zeile.',
    'Tap «To German» (in Chrome on a computer or a recent phone): the tip is German from then on, also on the next tour. Without a translator in the browser the button is missing and the tip stays English.': 'Tippe auf «Auf Deutsch» (in Chrome am Computer oder an einem neueren Handy): Der Tipp ist ab dann deutsch, auch auf der nächsten Tour. Ohne Übersetzer im Browser fehlt der Knopf, und der Tipp bleibt englisch.',
  },
};
