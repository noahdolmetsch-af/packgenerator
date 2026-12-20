// Material einfacher, Schritt 2 (Noah «1-5a» 20.12.2026, Thread «Materialverwaltung einfacher machen»): das Teil-Fenster
export default {
  title: 'Item window: the important things first',
  lead: 'An item now opens with the fields you change most: photo and name, category and weight, where it goes and when it comes along. The same window for a new item.',
  points: [
    { text: 'At the top at once: photo and name, category and weight, «Where it goes» and «Comes along on»; below only «On tour» and «More details»', go: { href: '#/gear', where: 'Gear › tap an item.' } },
    { text: 'The photo is the first field of «+ Item»: the app reads brand, model and item number from it and only suggests; «Save, next item» goes on with the next one', go: { href: '#/gear', where: 'Gear › «+ Item» › «Photo».' } },
    { text: 'Brand, note, building blocks, weather, power and the rest are one tap further under «More details», nothing is lost', go: { href: '#/gear' } },
  ],
  test: [
    'Open Bikes and gear › Gear and tap an item: at the top you see the photo field, the name, category, weight, «Where it goes» and «Comes along on». Change «Comes along on» to a building block and save: the item comes along with that block.',
    'Tap «+ Item», then «Photo» and choose a picture with printing: the app fills brand and model when it can read them. Type a name and tap «Save, next item»: a fresh window opens.',
  ],
  since: [],
  de: {
    'Item window: the important things first': 'Teil-Fenster: das Wichtige zuerst',
    'An item now opens with the fields you change most: photo and name, category and weight, where it goes and when it comes along. The same window for a new item.': 'Ein Teil öffnet jetzt mit den Feldern, die du am meisten änderst: Foto und Name, Kategorie und Gewicht, wo es hinkommt und wann es mitkommt. Dasselbe Fenster für ein neues Teil.',
    'At the top at once: photo and name, category and weight, «Where it goes» and «Comes along on»; below only «On tour» and «More details»': 'Oben gleich: Foto und Name, Kategorie und Gewicht, «Wo es hinkommt» und «Kommt mit auf»; darunter nur «Auf Tour» und «Mehr Angaben»',
    'Gear › tap an item.': 'Material › ein Teil antippen.',
    'The photo is the first field of «+ Item»: the app reads brand, model and item number from it and only suggests; «Save, next item» goes on with the next one': 'Das Foto ist das erste Feld von «+ Teil»: Die App liest Marke, Modell und Artikelnummer daraus und schlägt nur vor; «Speichern, nächstes Teil» macht gleich mit dem nächsten weiter',
    'Gear › «+ Item» › «Photo».': 'Material › «+ Teil» › «Foto».',
    'Brand, note, building blocks, weather, power and the rest are one tap further under «More details», nothing is lost': 'Marke, Notiz, Bausteine, Wetter, Strom und der Rest stehen einen Tipp weiter unter «Mehr Angaben», nichts geht verloren',
    'Open Bikes and gear › Gear and tap an item: at the top you see the photo field, the name, category, weight, «Where it goes» and «Comes along on». Change «Comes along on» to a building block and save: the item comes along with that block.': 'Öffne Velos und Material › Material und tippe ein Teil an: Oben siehst du das Fotofeld, den Namen, die Kategorie, das Gewicht, «Wo es hinkommt» und «Kommt mit auf». Stelle «Kommt mit auf» auf einen Baustein und speichere: Das Teil kommt mit diesem Baustein mit.',
    'Tap «+ Item», then «Photo» and choose a picture with printing: the app fills brand and model when it can read them. Type a name and tap «Save, next item»: a fresh window opens.': 'Tippe «+ Teil», dann «Foto» und wähle ein Bild mit Aufdruck: Die App füllt Marke und Modell, wenn sie sie lesen kann. Tippe einen Namen und dann «Speichern, nächstes Teil»: Ein frisches Fenster öffnet sich.',
  },
};
