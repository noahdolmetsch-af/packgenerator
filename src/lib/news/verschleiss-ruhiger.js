// Verschleiss ruhiger (Noah «1-5a» 01.01.2027, Thread «Verschleiss-Ansicht mit impeccable testen»)
export default {
  title: 'Wear: the parts first, one menu per part',
  lead: 'The page Wear starts with the parts, every part has one ⋯ menu, and the small cards stand behind one closed line.',
  points: [
    { text: 'Every part has a ⋯ menu: change how long it lasts, crash or noise, take it off the page', go: { href: '#/bikes?tab=care&view=wear', where: 'Bike care › Wear › a part › ⋯.' } },
    { text: 'The parts stand right under the bike chips; the chain card and the help come after them', go: { href: '#/bikes?tab=care&view=wear', where: 'Bike care › Wear › Parts.' } },
    { text: 'One line «The start point is missing for 6 parts» with one window for all of them', go: { href: '#/bikes?tab=care&view=wear', where: 'Bike care › Wear › Parts (when start points are missing).' } },
  ],
  small: [
    { box: 'fixed', text: 'The buttons «3 months · 6 months · 12 months» look like the other chips' },
    { box: 'fixed', text: 'The counter names the last service of a part instead of «No service recorded yet»' },
    { box: 'nicer', text: 'Chain rotation, noises, brands and reminders stand behind «More for wear»; the cost card shows only when a part runs out' },
  ],
  ohneBild: true,
  test: [
    'Open Bike care › Wear: the parts come first, each with a ⋯ button; its menu has «Change», «Hide» and «Crash or noise?».',
    'Under «Counter» stands «Last service: … (part)» when a part was serviced.',
    'Open «More for wear»: chain rotation, noises, brands and reminders are inside.',
  ],
  since: [],
  de: {
    'Wear: the parts first, one menu per part': 'Verschleiss: zuerst die Teile, ein Menü pro Teil',
    'The page Wear starts with the parts, every part has one ⋯ menu, and the small cards stand behind one closed line.': 'Die Seite Verschleiss beginnt mit den Teilen, jedes Teil hat ein ⋯-Menü, und die kleinen Karten stehen hinter einer zugeklappten Zeile.',
    'Every part has a ⋯ menu: change how long it lasts, crash or noise, take it off the page': 'Jedes Teil hat ein ⋯-Menü: Lebensdauer ändern, Sturz oder Geräusch, von der Seite nehmen',
    'Bike care › Wear › a part › ⋯.': 'Velopflege › Verschleiss › ein Teil › ⋯.',
    'The parts stand right under the bike chips; the chain card and the help come after them': 'Die Teile stehen gleich unter den Velo-Chips; die Kettenkarte und die Hilfe kommen danach',
    'Bike care › Wear › Parts.': 'Velopflege › Verschleiss › Teile.',
    'One line «The start point is missing for 6 parts» with one window for all of them': 'Eine Zeile «Bei 6 Teilen fehlt der Startpunkt» mit einem Fenster für alle',
    'Bike care › Wear › Parts (when start points are missing).': 'Velopflege › Verschleiss › Teile (wenn Startpunkte fehlen).',
    'The buttons «3 months · 6 months · 12 months» look like the other chips': 'Die Knöpfe «3 Monate · 6 Monate · 12 Monate» sehen aus wie die anderen Chips',
    'The counter names the last service of a part instead of «No service recorded yet»': 'Der Zähler nennt die letzte Wartung eines Teils statt «Noch kein Service erfasst»',
    'Chain rotation, noises, brands and reminders stand behind «More for wear»; the cost card shows only when a part runs out': 'Ketten-Rotation, Geräusche, Marken und Erinnerungen stehen hinter «Mehr zum Verschleiss»; die Kosten-Karte erscheint nur, wenn ein Teil zu Ende geht',
    'Open Bike care › Wear: the parts come first, each with a ⋯ button; its menu has «Change», «Hide» and «Crash or noise?».': 'Öffne Velopflege › Verschleiss: Zuerst kommen die Teile, jedes mit einem ⋯-Knopf; sein Menü hat «Ändern», «Ausblenden» und «Sturz oder Geräusch?».',
    'Under «Counter» stands «Last service: … (part)» when a part was serviced.': 'Unter «Zähler» steht «Letzte Wartung: … (Teil)», wenn ein Teil gewartet wurde.',
    'Open «More for wear»: chain rotation, noises, brands and reminders are inside.': 'Öffne «Mehr zum Verschleiss»: Ketten-Rotation, Geräusche, Marken und Erinnerungen stehen darin.',
  },
};
