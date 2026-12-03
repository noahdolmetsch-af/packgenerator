// Paket «Touren und Velo» (Noah 01.12.2026 «1a 2a 3a 4a 5a», 02.12.2026 «1a 2a 3a 4c», Bündelung 03.12.2026 «1a 2b 3a»)
export default {
  title: 'Take along, the tour page and the supply check',
  lead: 'Material and packing have two clear questions, the tour page shows the bike with its bags, and your next race checks the supply.',
  points: [
    { text: 'The tab «Sets» is now «Take along» with the chips «Building blocks» and «Templates»; the main equipment moved to the tab Material; what was called «kit» is called «outfit»', go: { href: '#/blocks' } },
    { text: 'The tour page draws your bike with its bags, and says «planned 20 h» for the hours you typed and «along the route» for the temperature of the route', go: null },
    { text: 'Trips › Races › Coming: the next race has a fifth tick «Supply» with the longest stretch of the route without a shop or water; you set the limit yourself', go: { href: '#/race', steps: [{ text: 'Coming|races' }] } },
  ],
  small: [{ box: 'fixed', text: 'The «?» window of blocks and templates says in one line what the difference is' }],
  test: [
    'Open Velos und Material: the tabs are Velos, Pflege, Material and Mitnehmen; Material ends with the chip «Hauptausrüstung», Mitnehmen has «Bausteine» and «Vorlagen».',
    'Open the tour page of a tour that has a bike with bags: under «Gear» the drawing «Bike and bags» stands above the lines of the gear.',
    'Go to Trips › Races and open the sample race; load its route and its stops, go back to «Coming»: the next race shows the tick «Supply». Tap «Limit: 80 km», enter 40: a longer stretch turns the tick orange.',
  ],
  since: [],
  de: {
    'Take along, the tour page and the supply check': 'Mitnehmen, die Tour-Seite und der Versorgungs-Check',
    'Material and packing have two clear questions, the tour page shows the bike with its bags, and your next race checks the supply.': 'Material und Packen haben zwei klare Fragen, die Tour-Seite zeigt das Velo mit den Taschen, und dein nächstes Rennen prüft die Versorgung.',
    'The tab «Sets» is now «Take along» with the chips «Building blocks» and «Templates»; the main equipment moved to the tab Material; what was called «kit» is called «outfit»': 'Der Reiter «Sets» heisst jetzt «Mitnehmen» mit den Chips «Bausteine» und «Vorlagen»; die Hauptausrüstung steht im Reiter Material; was «Kit» hiess, heisst «Outfit»',
    'The tour page draws your bike with its bags, and says «planned 20 h» for the hours you typed and «along the route» for the temperature of the route': 'Die Tour-Seite zeichnet dein Velo mit den Taschen und sagt «geplant 20 h» für die Stunden, die du getippt hast, und «entlang der Route» für die Temperatur der Strecke',
    'Trips › Races › Coming: the next race has a fifth tick «Supply» with the longest stretch of the route without a shop or water; you set the limit yourself': 'Touren › Rennen › Kommende: Das nächste Rennen hat einen fünften Haken «Versorgung» mit der längsten Strecke der Route ohne Laden oder Wasser; die Grenze stellst du selbst ein',
    'The «?» window of blocks and templates says in one line what the difference is': 'Das «?»-Fenster von Bausteinen und Vorlagen sagt in einer Zeile, was der Unterschied ist',
    'Open Velos und Material: the tabs are Velos, Pflege, Material and Mitnehmen; Material ends with the chip «Hauptausrüstung», Mitnehmen has «Bausteine» and «Vorlagen».': 'Öffne Velos und Material: Die Reiter sind Velos, Pflege, Material und Mitnehmen; Material endet mit dem Chip «Hauptausrüstung», Mitnehmen hat «Bausteine» und «Vorlagen».',
    'Open the tour page of a tour that has a bike with bags: under «Gear» the drawing «Bike and bags» stands above the lines of the gear.': 'Öffne die Tour-Seite einer Tour, die ein Velo mit Taschen hat: Unter «Gepäck» steht die Zeichnung «Velo und Taschen» über den Zeilen des Gepäcks.',
    'Go to Trips › Races and open the sample race; load its route and its stops, go back to «Coming»: the next race shows the tick «Supply». Tap «Limit: 80 km», enter 40: a longer stretch turns the tick orange.': 'Geh zu Touren › Rennen und öffne das Muster-Rennen; lade Route und Stopps, geh zurück zu «Kommende»: Das nächste Rennen zeigt den Haken «Versorgung». Tippe auf «Grenze: 80 km», gib 40 ein: Eine längere Strecke färbt den Haken orange.',
  },
};
