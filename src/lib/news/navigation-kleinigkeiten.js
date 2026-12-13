// «Kleine Navigationsfunde K-2 und K-4» (Noah «danach K1-K5» 13.12.2026): same name, different things; one home for the toolbox in the help texts
export default {
  title: 'Clearer names',
  lead: 'Two things that shared a name have their own now, and the help says where the toolbox is.',
  points: [
    {
      text: 'The tool «Compass» is now called «Direction»: «Compass» is only your goals page',
      go: { href: '#/me/tools', where: 'Trips › Toolbox: the tool that shows north is called «Direction».' },
    },
    {
      text: 'In Kursblick the first tab no longer shares its name with the home page',
      go: { href: '#/kurse', where: 'Kursblick: the first of the four tabs.' },
    },
    {
      text: 'The help texts name the toolbox where the bar shows it: Trips › Toolbox',
      go: { href: '#/me/tools', where: 'Trips › Toolbox: the same place as in the bar and in the line above the title.' },
    },
  ],
  small: [],
  test: [
    'Open Trips › Toolbox: the tool with north and your direction is called «Direction» (search «Compass» still finds it).',
    'Open Kursblick: the first of the four tabs is called differently than the home page.',
    'Open the handbook entry of a tool, for example «Calculator»: it starts with «Open Trips › Toolbox › …».',
  ],
  since: [],
  de: {
    'Clearer names': 'Klarere Namen',
    'Two things that shared a name have their own now, and the help says where the toolbox is.': 'Zwei Dinge, die gleich hiessen, haben jetzt je einen eigenen Namen, und die Hilfe sagt, wo der Werkzeugkasten ist.',
    'The tool «Compass» is now called «Direction»: «Compass» is only your goals page': 'Das Werkzeug «Kompass» heisst jetzt «Himmelsrichtung»: «Kompass» ist nur noch deine Seite mit den Zielen',
    'Trips › Toolbox: the tool that shows north is called «Direction».': 'Touren › Werkzeugkasten: das Werkzeug, das Norden zeigt, heisst «Himmelsrichtung».',
    'In Kursblick the first tab no longer shares its name with the home page': 'In Kursblick heisst der erste Reiter «Tageskurse» und nicht mehr «Heute» wie die Startseite',
    'Kursblick: the first of the four tabs.': 'Kursblick: der erste der vier Reiter.',
    'The help texts name the toolbox where the bar shows it: Trips › Toolbox': 'Die Hilfetexte nennen den Werkzeugkasten dort, wo ihn die Leiste zeigt: Touren › Werkzeugkasten',
    'Trips › Toolbox: the same place as in the bar and in the line above the title.': 'Touren › Werkzeugkasten: derselbe Ort wie in der Leiste und in der Zeile über dem Titel.',
    'Open Trips › Toolbox: the tool with north and your direction is called «Direction» (search «Compass» still finds it).': 'Öffne Touren › Werkzeugkasten: das Werkzeug mit Norden und deiner Richtung heisst «Himmelsrichtung» (die Suche nach «Kompass» findet es weiter).',
    'Open Kursblick: the first of the four tabs is called differently than the home page.': 'Öffne Kursblick: der erste der vier Reiter heisst «Tageskurse».',
    'Open the handbook entry of a tool, for example «Calculator»: it starts with «Open Trips › Toolbox › …».': 'Öffne im Handbuch ein Werkzeug, zum Beispiel «Rechner»: Der erste Schritt lautet «Öffne Touren › Werkzeugkasten › …».',
  },
};
